import fs from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { DshSession, DshWorkspace, PersistedState } from '../shared/types.js';
import { FlowStateStore, resolveDshHome } from './store.js';

export const name = 'conversation-flow';

export interface PluginConfig {
  dataDir?: string;
  dshHome?: string;
}

interface WebServerRoute {
  kind: 'exact' | 'prefix';
  path: string;
  handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>;
}

interface WebServerService {
  register(route: WebServerRoute): () => void;
}

interface SessionControllerListRow {
  sessionId?: string;
  id?: string;
  origin?: string;
  cwd?: string;
  running?: boolean;
  blank?: boolean;
  archived?: boolean;
  archivedAt?: string | number | null;
  createdAt?: string | number;
  updatedAt?: string | number;
  title?: string;
  displayTitle?: string;
  projections?: {
    values?: {
      title?: string;
      archived?: boolean;
      blank?: boolean;
      turnCount?: number;
      [key: string]: unknown;
    };
  };
}

interface SessionControllerService {
  list?(
    params?: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<{ items?: SessionControllerListRow[] } | SessionControllerListRow[]>;
  create?(
    params?: { cwd?: string; title?: string },
    signal?: AbortSignal,
  ): Promise<{ sessionId?: string; id?: string }>;
  rename?(
    params: { sessionId: string; title: string },
    signal?: AbortSignal,
  ): Promise<void>;
}

interface WorkspaceEntry {
  id?: string;
  title?: string;
  path?: string;
  sessionIds?: Iterable<string>;
}

interface WorkspaceServiceLike {
  list?(): WorkspaceEntry[] | Promise<WorkspaceEntry[]>;
  getAll?(): WorkspaceEntry[];
  getArchivedSessionIds?(): Iterable<string> | Promise<Iterable<string>>;
  archivedSessionIds?: Iterable<string>;
}

interface WorkspaceStorageFile {
  global?: {
    workspaceIds?: unknown;
    archivedSessionIds?: unknown;
  };
  tables?: {
    workspaces?: Record<
      string,
      {
        id?: string;
        path?: string;
        title?: string;
        defaultEnvironmentId?: string;
        sessionIds?: unknown;
      }
    >;
    environments?: Record<
      string,
      {
        resources?: Array<{
          kind?: string;
          path?: string;
        }>;
      }
    >;
  };
}

interface CordisContextLike {
  inject(deps: string[], callback: (ctx: CordisContextLike) => void): void;
  effect(callback: () => void | (() => void), label?: string): void;
  get<T = unknown>(serviceName: string): T | undefined;
  logger?: {
    info?(...args: unknown[]): void;
    warn?(...args: unknown[]): void;
    error?(...args: unknown[]): void;
  };
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  res.end(payload);
}

async function readJsonBody(req: IncomingMessage, maxBytes = 8 * 1024 * 1024): Promise<unknown> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('Request payload too large');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

function toIsoTime(value: string | number | undefined): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'number') {
    const ms = value > 1e12 ? value : value * 1000;
    return new Date(ms).toISOString();
  }
  return String(value);
}

function normalizeHostSessionRow(
  row: SessionControllerListRow,
  workspaceBySessionId: Map<string, DshWorkspace>,
): DshSession | null {
  const id = row.sessionId || row.id;
  if (!id || typeof id !== 'string') return null;

  const projTitle =
    typeof row.projections?.values?.title === 'string' ? row.projections.values.title.trim() : '';
  const rawTitle = (row.title ?? '').trim() || projTitle;
  const cwd = typeof row.cwd === 'string' ? row.cwd : undefined;
  const cwdBase = cwd ? cwd.replace(/[/\\]+$/, '').split(/[/\\]/).pop() : undefined;
  const displayTitle =
    (row.displayTitle ?? '').trim() || rawTitle || cwdBase || `会话 ${id.slice(0, 8)}`;

  const ws = workspaceBySessionId.get(id);

  return {
    id,
    title: rawTitle,
    displayTitle,
    cwd,
    origin: row.origin,
    running: Boolean(row.running),
    blank: Boolean(row.blank || row.projections?.values?.blank),
    createdAt: toIsoTime(row.createdAt),
    updatedAt: toIsoTime(row.updatedAt),
    workspaceId: ws?.id,
    workspaceTitle: ws?.title,
  };
}

async function collectWorkspaceMetadata(
  ctx: CordisContextLike,
  dshHome: string,
): Promise<{
  workspaces: DshWorkspace[];
  workspaceBySessionId: Map<string, DshWorkspace>;
  archivedSessionIds: Set<string>;
}> {
  const workspaces: DshWorkspace[] = [];
  const workspaceMap = new Map<string, DshWorkspace>();
  const workspaceBySessionId = new Map<string, DshWorkspace>();
  const archivedSessionIds = new Set<string>();

  // 1. Read DSH workspace storage (~/.dsh/storages/workspace.json)
  //    Only workspaces registered in tables.workspaces (and global.workspaceIds when present) are real DSH workspaces.
  try {
    const storagePath = path.join(dshHome, 'storages', 'workspace.json');
    const rawText = await fs.readFile(storagePath, 'utf8');
    const parsed = JSON.parse(rawText) as WorkspaceStorageFile;

    if (Array.isArray(parsed?.global?.archivedSessionIds)) {
      for (const id of parsed.global.archivedSessionIds) {
        if (typeof id === 'string' && id) archivedSessionIds.add(id);
      }
    }

    const activeWorkspaceIds = Array.isArray(parsed?.global?.workspaceIds)
      ? parsed.global.workspaceIds.filter((id): id is string => typeof id === 'string' && Boolean(id))
      : null;

    const wsTable = parsed?.tables?.workspaces;
    const envTable = parsed?.tables?.environments;
    if (wsTable && typeof wsTable === 'object') {
      const orderedIds =
        activeWorkspaceIds && activeWorkspaceIds.length > 0
          ? activeWorkspaceIds
          : Object.keys(wsTable);

      for (const wsId of orderedIds) {
        const ws = wsTable[wsId];
        if (!ws) continue;
        // DSH 0.3.x (v2) stores `ws.path` directly; DSH 0.4.0+ (v3) stores folder paths in `tables.environments[defaultEnvironmentId].resources`
        let resolvedPath = ws.path;
        if (!resolvedPath && ws.defaultEnvironmentId && envTable && typeof envTable === 'object') {
          const env = envTable[ws.defaultEnvironmentId];
          const firstDir = Array.isArray(env?.resources)
            ? env.resources.find((r) => typeof r?.path === 'string' && r.path.trim())
            : undefined;
          resolvedPath = firstDir?.path;
        }
        const wsTitle =
          ws.title?.trim() ||
          (resolvedPath ? resolvedPath.replace(/[/\\]+$/, '').split(/[/\\]/).pop() : '') ||
          wsId;
        const entry: DshWorkspace = {
          id: wsId,
          title: wsTitle,
          path: resolvedPath,
        };
        if (!workspaceMap.has(wsId)) {
          workspaceMap.set(wsId, entry);
          workspaces.push(entry);
        }
        if (Array.isArray(ws.sessionIds)) {
          for (const sid of ws.sessionIds) {
            if (typeof sid === 'string' && sid) {
              workspaceBySessionId.set(sid, entry);
            }
          }
        }
      }
    }
  } catch {
    // Storage file may not exist in fresh/test environments
  }

  // 2. Also query live workspace service if mounted in Cordis
  const wsService =
    ctx.get<WorkspaceServiceLike>('workspaceController') ??
    ctx.get<WorkspaceServiceLike>('workspaces');
  if (wsService) {
    try {
      const archivedFromSvc =
        typeof wsService.getArchivedSessionIds === 'function'
          ? await wsService.getArchivedSessionIds()
          : wsService.archivedSessionIds;
      if (archivedFromSvc) {
        for (const id of archivedFromSvc) {
          if (typeof id === 'string' && id) archivedSessionIds.add(id);
        }
      }

      const raw =
        typeof wsService.list === 'function'
          ? await wsService.list()
          : typeof wsService.getAll === 'function'
            ? wsService.getAll()
            : [];
      const list = Array.isArray(raw) ? raw : [];
      for (const item of list) {
        if (!item) continue;
        const wsId = item.id || item.path || item.title || 'workspace';
        const wsTitle = item.title || (item.path ? item.path.split(/[/\\]/).pop() : '') || wsId;
        const entry: DshWorkspace = workspaceMap.get(wsId) ?? {
          id: wsId,
          title: wsTitle,
          path: item.path,
        };
        if (!workspaceMap.has(wsId)) {
          workspaceMap.set(wsId, entry);
          workspaces.push(entry);
        }
        if (item.sessionIds) {
          for (const sid of item.sessionIds) {
            if (typeof sid === 'string' && !workspaceBySessionId.has(sid)) {
              workspaceBySessionId.set(sid, entry);
            }
          }
        }
      }
    } catch {
      // Optional service enrichment
    }
  }

  return { workspaces, workspaceBySessionId, archivedSessionIds };
}

function isRowArchived(row: SessionControllerListRow, archivedSet: Set<string>): boolean {
  const id = row.sessionId || row.id;
  if (id && archivedSet.has(id)) return true;
  if (row.archived === true) return true;
  if (row.archivedAt !== undefined && row.archivedAt !== null && row.archivedAt !== '') return true;
  if (row.projections?.values?.archived === true) return true;
  return false;
}

function isRowBlank(row: SessionControllerListRow): boolean {
  if (row.blank === true) return true;
  if (row.projections?.values?.blank === true) return true;
  const hasTitle = Boolean(
    (typeof row.title === 'string' && row.title.trim()) ||
      (typeof row.projections?.values?.title === 'string' &&
        row.projections.values.title.trim()),
  );
  if (
    typeof row.projections?.values?.turnCount === 'number' &&
    row.projections.values.turnCount === 0 &&
    !hasTitle
  ) {
    return true;
  }
  return false;
}

async function fetchAllHostSessions(
  ctx: CordisContextLike,
  dshHome: string,
  includeSubagents: boolean,
): Promise<{
  sessions: DshSession[];
  workspaces: DshWorkspace[];
  archivedSessionIds: string[];
  blankSessionIds: string[];
  connected: boolean;
  error?: string;
}> {
  const controller = ctx.get<SessionControllerService>('sessionController');
  const { workspaces, workspaceBySessionId, archivedSessionIds } = await collectWorkspaceMetadata(
    ctx,
    dshHome,
  );
  const blankSessionIds: string[] = [];

  if (!controller || typeof controller.list !== 'function') {
    return {
      sessions: [],
      workspaces,
      archivedSessionIds: Array.from(archivedSessionIds),
      blankSessionIds,
      connected: false,
      error: 'sessionController service unavailable',
    };
  }

  try {
    const result = await controller.list({});
    const rows = Array.isArray(result) ? result : (result?.items ?? []);
    const sessions: DshSession[] = [];
    for (const row of rows) {
      const rid = row.sessionId || row.id;
      if (isRowArchived(row, archivedSessionIds)) {
        if (rid) archivedSessionIds.add(rid);
        continue;
      }
      if (isRowBlank(row)) {
        if (rid) blankSessionIds.push(rid);
        continue;
      }
      if (!includeSubagents && (row.origin === 'subagent' || row.origin === 'side')) {
        continue;
      }
      const norm = normalizeHostSessionRow(row, workspaceBySessionId);
      if (norm) sessions.push(norm);
    }
    sessions.sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
    return {
      sessions,
      workspaces,
      archivedSessionIds: Array.from(archivedSessionIds),
      blankSessionIds,
      connected: true,
    };
  } catch (err: unknown) {
    return {
      sessions: [],
      workspaces,
      archivedSessionIds: Array.from(archivedSessionIds),
      blankSessionIds,
      connected: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export function apply(ctx: CordisContextLike, config?: PluginConfig): void {
  const dshHome = config?.dshHome?.trim() || resolveDshHome();
  const store = new FlowStateStore(config?.dataDir);

  ctx.inject(['webServer'], (hostCtx) => {
    const webServer = hostCtx.get<WebServerService>('webServer');
    if (!webServer || typeof webServer.register !== 'function') return;

    const disposers: Array<() => void> = [];
    const register = (route: WebServerRoute) => {
      const dispose = webServer.register(route);
      if (typeof dispose === 'function') disposers.push(dispose);
    };

    try {
      register({
        kind: 'exact',
        path: '/conversation-flow/state',
        handler: async (req, res) => {
          if (req.method === 'GET') {
            try {
              const state = await store.load();
              sendJson(res, 200, { ok: true, state });
            } catch (err: unknown) {
              sendJson(res, 500, {
                ok: false,
                error: err instanceof Error ? err.message : String(err),
              });
            }
            return;
          }

          if (req.method === 'PUT' || req.method === 'POST') {
            try {
              const body = (await readJsonBody(req)) as { state?: PersistedState } | PersistedState;
              const rawState =
                body && typeof body === 'object' && 'state' in body && body.state
                  ? body.state
                  : body;
              const saved = await store.save(rawState as PersistedState);
              sendJson(res, 200, {
                ok: true,
                savedAt: new Date().toISOString(),
                canvasCount: saved.canvases.length,
              });
            } catch (err: unknown) {
              sendJson(res, 400, {
                ok: false,
                error: err instanceof Error ? err.message : String(err),
              });
            }
            return;
          }

          res.writeHead(405, { allow: 'GET, PUT, POST' });
          res.end();
        },
      });

      register({
        kind: 'exact',
        path: '/conversation-flow/sessions',
        handler: async (req, res) => {
          if (req.method === 'GET') {
            const url = new URL(req.url || '/conversation-flow/sessions', 'http://localhost');
            const includeSubagents = url.searchParams.get('includeSubagents') === '1';
            const data = await fetchAllHostSessions(hostCtx, dshHome, includeSubagents);
            sendJson(res, 200, data);
            return;
          }

          if (req.method === 'POST') {
            const controller = hostCtx.get<SessionControllerService>('sessionController');
            if (!controller || typeof controller.create !== 'function') {
              sendJson(res, 503, { error: 'sessionController.create unavailable' });
              return;
            }
            try {
              const body = (await readJsonBody(req)) as { title?: string; cwd?: string };
              const created = await controller.create({
                cwd: body?.cwd?.trim() || undefined,
              });
              const sessionId = created?.sessionId || created?.id;
              if (!sessionId) {
                sendJson(res, 500, { error: 'Empty sessionId returned by DSH' });
                return;
              }
              const title = body?.title?.trim();
              if (title && typeof controller.rename === 'function') {
                await controller.rename({ sessionId, title }).catch(() => {});
              }
              const now = new Date().toISOString();
              const session: DshSession = {
                id: sessionId,
                title: title || '',
                displayTitle: title || `会话 ${sessionId.slice(0, 8)}`,
                cwd: body?.cwd?.trim() || undefined,
                running: false,
                blank: false,
                createdAt: now,
                updatedAt: now,
              };
              sendJson(res, 200, { ok: true, session });
            } catch (err: unknown) {
              sendJson(res, 500, {
                error: err instanceof Error ? err.message : String(err),
              });
            }
            return;
          }

          res.writeHead(405, { allow: 'GET, POST' });
          res.end();
        },
      });

      // Rename a DSH session title directly from the canvas
      register({
        kind: 'exact',
        path: '/conversation-flow/sessions/rename',
        handler: async (req, res) => {
          if (req.method !== 'POST' && req.method !== 'PUT') {
            res.writeHead(405, { allow: 'POST, PUT' });
            res.end();
            return;
          }
          const controller = hostCtx.get<SessionControllerService>('sessionController');
          if (!controller || typeof controller.rename !== 'function') {
            sendJson(res, 503, { ok: false, error: 'sessionController.rename unavailable' });
            return;
          }
          try {
            const body = (await readJsonBody(req)) as { sessionId?: string; title?: string };
            const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
            const title = typeof body?.title === 'string' ? body.title.trim() : '';
            if (!sessionId || !title) {
              sendJson(res, 400, { ok: false, error: 'sessionId and non-empty title are required' });
              return;
            }
            await controller.rename({ sessionId, title });
            sendJson(res, 200, { ok: true, sessionId, title });
          } catch (err: unknown) {
            sendJson(res, 500, {
              ok: false,
              error: err instanceof Error ? err.message : String(err),
            });
          }
        },
      });
    } catch (err) {
      for (const dispose of disposers.splice(0).reverse()) {
        try {
          dispose();
        } catch {
          // ignore
        }
      }
      throw err;
    }

    hostCtx.effect(() => () => {
      for (const dispose of disposers.splice(0).reverse()) {
        try {
          dispose();
        } catch {
          // ignore
        }
      }
    }, 'conversation-flow: webServer routes');
  });
}
