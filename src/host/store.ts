import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  Canvas,
  CanvasEdge,
  CanvasFrame,
  CanvasNode,
  ConversationNote,
  DshSession,
  PersistedState,
} from '../shared/types.js';

export function resolveDshHome(): string {
  const envHome = process.env.DSH_HOME?.trim();
  if (envHome) return envHome;
  return path.join(os.homedir(), '.dsh');
}

export function createDefaultCanvas(name = '默认任务流程'): Canvas {
  const now = new Date().toISOString();
  return {
    id: `canvas_${crypto.randomBytes(6).toString('hex')}`,
    name,
    description: '',
    createdAt: now,
    updatedAt: now,
    viewport: { x: 80, y: 80, zoom: 1 },
    nodes: [],
    frames: [],
    edges: [],
  };
}

export function createDefaultState(): PersistedState {
  const initialCanvas = createDefaultCanvas('默认任务流程');
  return {
    version: 1,
    activeCanvasId: initialCanvas.id,
    canvases: [initialCanvas],
    notes: {},
    sessionCache: {},
    preferences: {},
  };
}

export function normalizeState(raw: unknown): PersistedState {
  if (!raw || typeof raw !== 'object') {
    return createDefaultState();
  }
  const obj = raw as Partial<PersistedState>;
  const canvases: Canvas[] =
    Array.isArray(obj.canvases) && obj.canvases.length > 0
      ? obj.canvases.map((c) => ({
          id:
            typeof c.id === 'string' && c.id
              ? c.id
              : `canvas_${crypto.randomBytes(6).toString('hex')}`,
          name: typeof c.name === 'string' && c.name.trim() ? c.name : '未命名画布',
          description: typeof c.description === 'string' ? c.description : '',
          createdAt: typeof c.createdAt === 'string' ? c.createdAt : new Date().toISOString(),
          updatedAt: typeof c.updatedAt === 'string' ? c.updatedAt : new Date().toISOString(),
          viewport:
            c.viewport &&
            typeof c.viewport.x === 'number' &&
            typeof c.viewport.y === 'number' &&
            typeof c.viewport.zoom === 'number'
              ? c.viewport
              : { x: 80, y: 80, zoom: 1 },
          nodes: Array.isArray(c.nodes) ? (c.nodes as CanvasNode[]) : [],
          frames: Array.isArray(c.frames) ? (c.frames as CanvasFrame[]) : [],
          edges: Array.isArray(c.edges) ? (c.edges as CanvasEdge[]) : [],
        }))
      : [createDefaultCanvas('默认任务流程')];

  const activeCanvasId =
    typeof obj.activeCanvasId === 'string' && canvases.some((c) => c.id === obj.activeCanvasId)
      ? obj.activeCanvasId
      : canvases[0].id;

  return {
    version: 1,
    activeCanvasId,
    canvases,
    notes:
      obj.notes && typeof obj.notes === 'object'
        ? (obj.notes as Record<string, ConversationNote>)
        : {},
    sessionCache:
      obj.sessionCache && typeof obj.sessionCache === 'object'
        ? (obj.sessionCache as Record<string, DshSession>)
        : {},
    preferences:
      obj.preferences && typeof obj.preferences === 'object'
        ? {
            selectedWorkspaceId:
              typeof obj.preferences.selectedWorkspaceId === 'string'
                ? obj.preferences.selectedWorkspaceId
                : undefined,
          }
        : {},
  };
}

export class FlowStateStore {
  readonly filePath: string;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(dataDir?: string) {
    const dir = dataDir?.trim() || path.join(resolveDshHome(), 'conversation-flow');
    this.filePath = path.join(dir, 'state.json');
  }

  async load(): Promise<PersistedState> {
    try {
      const content = await fs.readFile(this.filePath, 'utf8');
      return normalizeState(JSON.parse(content));
    } catch (err: unknown) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === 'ENOENT') {
        const initial = createDefaultState();
        await this.save(initial);
        return initial;
      }
      try {
        await fs.copyFile(this.filePath, `${this.filePath}.bak.${Date.now()}`);
      } catch {
        // ignore backup errors
      }
      const initial = createDefaultState();
      await this.save(initial);
      return initial;
    }
  }

  async save(state: PersistedState): Promise<PersistedState> {
    const normalized = normalizeState(state);
    this.writeQueue = this.writeQueue.then(async () => {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(normalized, null, 2), 'utf8');
      await fs.rename(tmpPath, this.filePath);
    });
    await this.writeQueue;
    return normalized;
  }
}
