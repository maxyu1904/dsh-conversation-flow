// src/host/index.ts
import fs2 from "node:fs/promises";
import path2 from "node:path";

// src/host/store.ts
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
function resolveDshHome() {
  const envHome = process.env.DSH_HOME?.trim();
  if (envHome) return envHome;
  return path.join(os.homedir(), ".dsh");
}
function createDefaultCanvas(name2 = "\u9ED8\u8BA4\u4EFB\u52A1\u6D41\u7A0B") {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  return {
    id: `canvas_${crypto.randomBytes(6).toString("hex")}`,
    name: name2,
    description: "",
    createdAt: now,
    updatedAt: now,
    viewport: { x: 80, y: 80, zoom: 1 },
    nodes: [],
    frames: [],
    edges: []
  };
}
function createDefaultState() {
  const initialCanvas = createDefaultCanvas("\u9ED8\u8BA4\u4EFB\u52A1\u6D41\u7A0B");
  return {
    version: 1,
    activeCanvasId: initialCanvas.id,
    canvases: [initialCanvas],
    notes: {},
    sessionCache: {},
    preferences: {}
  };
}
function normalizeState(raw) {
  if (!raw || typeof raw !== "object") {
    return createDefaultState();
  }
  const obj = raw;
  const canvases = Array.isArray(obj.canvases) && obj.canvases.length > 0 ? obj.canvases.map((c) => ({
    id: typeof c.id === "string" && c.id ? c.id : `canvas_${crypto.randomBytes(6).toString("hex")}`,
    name: typeof c.name === "string" && c.name.trim() ? c.name : "\u672A\u547D\u540D\u753B\u5E03",
    description: typeof c.description === "string" ? c.description : "",
    createdAt: typeof c.createdAt === "string" ? c.createdAt : (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: typeof c.updatedAt === "string" ? c.updatedAt : (/* @__PURE__ */ new Date()).toISOString(),
    viewport: c.viewport && typeof c.viewport.x === "number" && typeof c.viewport.y === "number" && typeof c.viewport.zoom === "number" ? c.viewport : { x: 80, y: 80, zoom: 1 },
    nodes: Array.isArray(c.nodes) ? c.nodes : [],
    frames: Array.isArray(c.frames) ? c.frames : [],
    edges: Array.isArray(c.edges) ? c.edges : []
  })) : [createDefaultCanvas("\u9ED8\u8BA4\u4EFB\u52A1\u6D41\u7A0B")];
  const activeCanvasId = typeof obj.activeCanvasId === "string" && canvases.some((c) => c.id === obj.activeCanvasId) ? obj.activeCanvasId : canvases[0].id;
  return {
    version: 1,
    activeCanvasId,
    canvases,
    notes: obj.notes && typeof obj.notes === "object" ? obj.notes : {},
    sessionCache: obj.sessionCache && typeof obj.sessionCache === "object" ? obj.sessionCache : {},
    preferences: obj.preferences && typeof obj.preferences === "object" ? {
      selectedWorkspaceId: typeof obj.preferences.selectedWorkspaceId === "string" ? obj.preferences.selectedWorkspaceId : void 0
    } : {}
  };
}
var FlowStateStore = class {
  filePath;
  writeQueue = Promise.resolve();
  constructor(dataDir) {
    const dir = dataDir?.trim() || path.join(resolveDshHome(), "conversation-flow");
    this.filePath = path.join(dir, "state.json");
  }
  async load() {
    try {
      const content = await fs.readFile(this.filePath, "utf8");
      return normalizeState(JSON.parse(content));
    } catch (err) {
      const code = err?.code;
      if (code === "ENOENT") {
        const initial2 = createDefaultState();
        await this.save(initial2);
        return initial2;
      }
      try {
        await fs.copyFile(this.filePath, `${this.filePath}.bak.${Date.now()}`);
      } catch {
      }
      const initial = createDefaultState();
      await this.save(initial);
      return initial;
    }
  }
  async save(state) {
    const normalized = normalizeState(state);
    this.writeQueue = this.writeQueue.then(async () => {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(normalized, null, 2), "utf8");
      await fs.rename(tmpPath, this.filePath);
    });
    await this.writeQueue;
    return normalized;
  }
};

// src/host/index.ts
var name = "conversation-flow";
function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(payload);
}
async function readJsonBody(req, maxBytes = 8 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error("Request payload too large");
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  return raw ? JSON.parse(raw) : {};
}
function toIsoTime(value) {
  if (value === void 0 || value === null || value === "") return void 0;
  if (typeof value === "number") {
    const ms = value > 1e12 ? value : value * 1e3;
    return new Date(ms).toISOString();
  }
  return String(value);
}
function normalizeHostSessionRow(row, workspaceBySessionId) {
  const id = row.sessionId || row.id;
  if (!id || typeof id !== "string") return null;
  const projTitle = typeof row.projections?.values?.title === "string" ? row.projections.values.title.trim() : "";
  const rawTitle = (row.title ?? "").trim() || projTitle;
  const cwd = typeof row.cwd === "string" ? row.cwd : void 0;
  const cwdBase = cwd ? cwd.replace(/[/\\]+$/, "").split(/[/\\]/).pop() : void 0;
  const displayTitle = (row.displayTitle ?? "").trim() || rawTitle || cwdBase || `\u4F1A\u8BDD ${id.slice(0, 8)}`;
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
    workspaceTitle: ws?.title
  };
}
async function collectWorkspaceMetadata(ctx, dshHome) {
  const workspaces = [];
  const workspaceMap = /* @__PURE__ */ new Map();
  const workspaceBySessionId = /* @__PURE__ */ new Map();
  const archivedSessionIds = /* @__PURE__ */ new Set();
  try {
    const storagePath = path2.join(dshHome, "storages", "workspace.json");
    const rawText = await fs2.readFile(storagePath, "utf8");
    const parsed = JSON.parse(rawText);
    if (Array.isArray(parsed?.global?.archivedSessionIds)) {
      for (const id of parsed.global.archivedSessionIds) {
        if (typeof id === "string" && id) archivedSessionIds.add(id);
      }
    }
    const activeWorkspaceIds = Array.isArray(parsed?.global?.workspaceIds) ? parsed.global.workspaceIds.filter((id) => typeof id === "string" && Boolean(id)) : null;
    const wsTable = parsed?.tables?.workspaces;
    const envTable = parsed?.tables?.environments;
    if (wsTable && typeof wsTable === "object") {
      const orderedIds = activeWorkspaceIds && activeWorkspaceIds.length > 0 ? activeWorkspaceIds : Object.keys(wsTable);
      for (const wsId of orderedIds) {
        const ws = wsTable[wsId];
        if (!ws) continue;
        let resolvedPath = ws.path;
        if (!resolvedPath && ws.defaultEnvironmentId && envTable && typeof envTable === "object") {
          const env = envTable[ws.defaultEnvironmentId];
          const firstDir = Array.isArray(env?.resources) ? env.resources.find((r) => typeof r?.path === "string" && r.path.trim()) : void 0;
          resolvedPath = firstDir?.path;
        }
        const wsTitle = ws.title?.trim() || (resolvedPath ? resolvedPath.replace(/[/\\]+$/, "").split(/[/\\]/).pop() : "") || wsId;
        const entry = {
          id: wsId,
          title: wsTitle,
          path: resolvedPath
        };
        if (!workspaceMap.has(wsId)) {
          workspaceMap.set(wsId, entry);
          workspaces.push(entry);
        }
        if (Array.isArray(ws.sessionIds)) {
          for (const sid of ws.sessionIds) {
            if (typeof sid === "string" && sid) {
              workspaceBySessionId.set(sid, entry);
            }
          }
        }
      }
    }
  } catch {
  }
  const wsService = ctx.get("workspaceController") ?? ctx.get("workspaces");
  if (wsService) {
    try {
      const archivedFromSvc = typeof wsService.getArchivedSessionIds === "function" ? await wsService.getArchivedSessionIds() : wsService.archivedSessionIds;
      if (archivedFromSvc) {
        for (const id of archivedFromSvc) {
          if (typeof id === "string" && id) archivedSessionIds.add(id);
        }
      }
      const raw = typeof wsService.list === "function" ? await wsService.list() : typeof wsService.getAll === "function" ? wsService.getAll() : [];
      const list = Array.isArray(raw) ? raw : [];
      for (const item of list) {
        if (!item) continue;
        const wsId = item.id || item.path || item.title || "workspace";
        const wsTitle = item.title || (item.path ? item.path.split(/[/\\]/).pop() : "") || wsId;
        const entry = workspaceMap.get(wsId) ?? {
          id: wsId,
          title: wsTitle,
          path: item.path
        };
        if (!workspaceMap.has(wsId)) {
          workspaceMap.set(wsId, entry);
          workspaces.push(entry);
        }
        if (item.sessionIds) {
          for (const sid of item.sessionIds) {
            if (typeof sid === "string" && !workspaceBySessionId.has(sid)) {
              workspaceBySessionId.set(sid, entry);
            }
          }
        }
      }
    } catch {
    }
  }
  return { workspaces, workspaceBySessionId, archivedSessionIds };
}
function isRowArchived(row, archivedSet) {
  const id = row.sessionId || row.id;
  if (id && archivedSet.has(id)) return true;
  if (row.archived === true) return true;
  if (row.archivedAt !== void 0 && row.archivedAt !== null && row.archivedAt !== "") return true;
  if (row.projections?.values?.archived === true) return true;
  return false;
}
function isRowBlank(row) {
  if (row.blank === true) return true;
  if (row.projections?.values?.blank === true) return true;
  const hasTitle = Boolean(
    typeof row.title === "string" && row.title.trim() || typeof row.projections?.values?.title === "string" && row.projections.values.title.trim()
  );
  if (typeof row.projections?.values?.turnCount === "number" && row.projections.values.turnCount === 0 && !hasTitle) {
    return true;
  }
  return false;
}
async function fetchAllHostSessions(ctx, dshHome, includeSubagents) {
  const controller = ctx.get("sessionController");
  const { workspaces, workspaceBySessionId, archivedSessionIds } = await collectWorkspaceMetadata(
    ctx,
    dshHome
  );
  const blankSessionIds = [];
  if (!controller || typeof controller.list !== "function") {
    return {
      sessions: [],
      workspaces,
      archivedSessionIds: Array.from(archivedSessionIds),
      blankSessionIds,
      connected: false,
      error: "sessionController service unavailable"
    };
  }
  try {
    const result = await controller.list({});
    const rows = Array.isArray(result) ? result : result?.items ?? [];
    const sessions = [];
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
      if (!includeSubagents && (row.origin === "subagent" || row.origin === "side")) {
        continue;
      }
      const norm = normalizeHostSessionRow(row, workspaceBySessionId);
      if (norm) sessions.push(norm);
    }
    sessions.sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
    return {
      sessions,
      workspaces,
      archivedSessionIds: Array.from(archivedSessionIds),
      blankSessionIds,
      connected: true
    };
  } catch (err) {
    return {
      sessions: [],
      workspaces,
      archivedSessionIds: Array.from(archivedSessionIds),
      blankSessionIds,
      connected: false,
      error: err instanceof Error ? err.message : String(err)
    };
  }
}
function apply(ctx, config) {
  const dshHome = config?.dshHome?.trim() || resolveDshHome();
  const store = new FlowStateStore(config?.dataDir);
  ctx.inject(["webServer"], (hostCtx) => {
    const webServer = hostCtx.get("webServer");
    if (!webServer || typeof webServer.register !== "function") return;
    const disposers = [];
    const register = (route) => {
      const dispose = webServer.register(route);
      if (typeof dispose === "function") disposers.push(dispose);
    };
    try {
      register({
        kind: "exact",
        path: "/conversation-flow/state",
        handler: async (req, res) => {
          if (req.method === "GET") {
            try {
              const state = await store.load();
              sendJson(res, 200, { ok: true, state });
            } catch (err) {
              sendJson(res, 500, {
                ok: false,
                error: err instanceof Error ? err.message : String(err)
              });
            }
            return;
          }
          if (req.method === "PUT" || req.method === "POST") {
            try {
              const body = await readJsonBody(req);
              const rawState = body && typeof body === "object" && "state" in body && body.state ? body.state : body;
              const saved = await store.save(rawState);
              sendJson(res, 200, {
                ok: true,
                savedAt: (/* @__PURE__ */ new Date()).toISOString(),
                canvasCount: saved.canvases.length
              });
            } catch (err) {
              sendJson(res, 400, {
                ok: false,
                error: err instanceof Error ? err.message : String(err)
              });
            }
            return;
          }
          res.writeHead(405, { allow: "GET, PUT, POST" });
          res.end();
        }
      });
      register({
        kind: "exact",
        path: "/conversation-flow/sessions",
        handler: async (req, res) => {
          if (req.method === "GET") {
            const url = new URL(req.url || "/conversation-flow/sessions", "http://localhost");
            const includeSubagents = url.searchParams.get("includeSubagents") === "1";
            const data = await fetchAllHostSessions(hostCtx, dshHome, includeSubagents);
            sendJson(res, 200, data);
            return;
          }
          if (req.method === "POST") {
            const controller = hostCtx.get("sessionController");
            if (!controller || typeof controller.create !== "function") {
              sendJson(res, 503, { error: "sessionController.create unavailable" });
              return;
            }
            try {
              const body = await readJsonBody(req);
              const created = await controller.create({
                cwd: body?.cwd?.trim() || void 0
              });
              const sessionId = created?.sessionId || created?.id;
              if (!sessionId) {
                sendJson(res, 500, { error: "Empty sessionId returned by DSH" });
                return;
              }
              const title = body?.title?.trim();
              if (title && typeof controller.rename === "function") {
                await controller.rename({ sessionId, title }).catch(() => {
                });
              }
              const now = (/* @__PURE__ */ new Date()).toISOString();
              const session = {
                id: sessionId,
                title: title || "",
                displayTitle: title || `\u4F1A\u8BDD ${sessionId.slice(0, 8)}`,
                cwd: body?.cwd?.trim() || void 0,
                running: false,
                blank: false,
                createdAt: now,
                updatedAt: now
              };
              sendJson(res, 200, { ok: true, session });
            } catch (err) {
              sendJson(res, 500, {
                error: err instanceof Error ? err.message : String(err)
              });
            }
            return;
          }
          res.writeHead(405, { allow: "GET, POST" });
          res.end();
        }
      });
      register({
        kind: "exact",
        path: "/conversation-flow/sessions/rename",
        handler: async (req, res) => {
          if (req.method !== "POST" && req.method !== "PUT") {
            res.writeHead(405, { allow: "POST, PUT" });
            res.end();
            return;
          }
          const controller = hostCtx.get("sessionController");
          if (!controller || typeof controller.rename !== "function") {
            sendJson(res, 503, { ok: false, error: "sessionController.rename unavailable" });
            return;
          }
          try {
            const body = await readJsonBody(req);
            const sessionId = typeof body?.sessionId === "string" ? body.sessionId.trim() : "";
            const title = typeof body?.title === "string" ? body.title.trim() : "";
            if (!sessionId || !title) {
              sendJson(res, 400, { ok: false, error: "sessionId and non-empty title are required" });
              return;
            }
            await controller.rename({ sessionId, title });
            sendJson(res, 200, { ok: true, sessionId, title });
          } catch (err) {
            sendJson(res, 500, {
              ok: false,
              error: err instanceof Error ? err.message : String(err)
            });
          }
        }
      });
    } catch (err) {
      for (const dispose of disposers.splice(0).reverse()) {
        try {
          dispose();
        } catch {
        }
      }
      throw err;
    }
    hostCtx.effect(() => () => {
      for (const dispose of disposers.splice(0).reverse()) {
        try {
          dispose();
        } catch {
        }
      }
    }, "conversation-flow: webServer routes");
  });
}
export {
  apply,
  name
};
