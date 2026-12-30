import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  isCustomNode,
  type AccentColor,
  type Canvas,
  type CanvasEdge,
  type CanvasFrame,
  type CanvasNode,
  type CanvasViewport,
  type DshSession,
  type DshWorkspace,
  type NodeStatus,
  type PersistedState,
} from '../shared/types.js';
import { TopBar } from './components/TopBar.js';
import { Sidebar } from './components/Sidebar.js';
import { Inspector, type SelectionState } from './components/Inspector.js';
import { FlowCanvas } from './components/FlowCanvas.js';
import {
  arrangeFrameMembers,
  autoLayoutCanvas,
  computeFrameBoundsForNodes,
  DEFAULT_NODE_HEIGHT,
  DEFAULT_NODE_WIDTH,
  expandFrameToContainNode,
  findContainingFrame,
  getEffectiveFrameRect,
  layoutFrameSubgraph,
} from './geometry.js';

export interface DshClientBridge {
  loadState(): Promise<PersistedState | null>;
  saveState(state: PersistedState): Promise<boolean>;
  fetchHostSessions(includeSubagents: boolean): Promise<{
    sessions: DshSession[];
    workspaces: DshWorkspace[];
    archivedSessionIds: string[];
    blankSessionIds: string[];
  }>;
  getLiveClientSessions(includeSubagents: boolean, excludedIds: Set<string>): DshSession[];
  subscribeLiveClientSessions(listener: () => void): () => void;
  createSession(params: {
    title?: string;
    cwd?: string;
  }): Promise<{ session?: DshSession; error?: string }>;
  renameSession(sessionId: string, title: string): Promise<{ ok: boolean; error?: string }>;
  openSession(sessionId: string): boolean;
}

const LOCAL_FALLBACK_KEY = 'dsh-conversation-flow:state:v1';

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createEmptyCanvas(name: string): Canvas {
  const now = new Date().toISOString();
  return {
    id: makeId('canvas'),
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

function createInitialState(): PersistedState {
  const c = createEmptyCanvas('默认任务流程');
  return {
    version: 1,
    activeCanvasId: c.id,
    canvases: [c],
    notes: {},
    sessionCache: {},
    preferences: { selectedWorkspaceId: 'all' },
  };
}

function readLocalFallback(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_FALLBACK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (parsed && Array.isArray(parsed.canvases) && parsed.canvases.length > 0) return parsed;
  } catch {
    // ignore
  }
  return null;
}

function writeLocalFallback(state: PersistedState): void {
  try {
    window.localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export const App: React.FC<{ bridge: DshClientBridge }> = ({ bridge }) => {
  const [state, setState] = useState<PersistedState>(() => readLocalFallback() ?? createInitialState());
  const [hostSessions, setHostSessions] = useState<DshSession[]>([]);
  const [workspaces, setWorkspaces] = useState<DshWorkspace[]>([]);
  const [excludedSessionIds, setExcludedSessionIds] = useState<Set<string>>(() => new Set());
  const [liveSessionsTick, setLiveSessionsTick] = useState(0);
  const [includeSubagents, setIncludeSubagents] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');

  const [viewportVersion, setViewportVersion] = useState(0);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [selection, setSelection] = useState<SelectionState>({ type: 'none' });
  const [toast, setToast] = useState<string | null>(null);

  const [promptModal, setPromptModal] = useState<{
    title: string;
    placeholder: string;
    initial: string;
    onConfirm: (val: string) => void;
  } | null>(null);
  const [promptDraft, setPromptDraft] = useState('');

  const [createModal, setCreateModal] = useState(false);
  const [newSessNote, setNewSessNote] = useState('');
  const [newSessTitle, setNewSessTitle] = useState('');
  const [newSessCwd, setNewSessCwd] = useState('');
  const [creatingSess, setCreatingSess] = useState(false);

  const [undoStack, setUndoStack] = useState<PersistedState[]>([]);
  const [redoStack, setRedoStack] = useState<PersistedState[]>([]);

  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const dirtyRef = useRef(false);
  const latestStateRef = useRef<PersistedState>(state);
  latestStateRef.current = state;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  useEffect(() => {
    return bridge.subscribeLiveClientSessions(() => {
      setLiveSessionsTick((n) => n + 1);
    });
  }, [bridge]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsRefreshing(true);
      try {
        const [remoteState, remoteSessionsRes] = await Promise.all([
          bridge.loadState(),
          bridge.fetchHostSessions(includeSubagents),
        ]);
        if (cancelled) return;
        if (remoteState && Array.isArray(remoteState.canvases) && remoteState.canvases.length > 0) {
          setState(remoteState);
          writeLocalFallback(remoteState);
          setViewportVersion((v) => v + 1);
        }
        setHostSessions(remoteSessionsRes.sessions);
        setWorkspaces(remoteSessionsRes.workspaces);
        setExcludedSessionIds(
          new Set([
            ...remoteSessionsRes.archivedSessionIds,
            ...remoteSessionsRes.blankSessionIds,
          ]),
        );
      } finally {
        if (!cancelled) setIsRefreshing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [bridge, includeSubagents]);

  const flushSave = useCallback(
    async (snapshot: PersistedState) => {
      dirtyRef.current = false;
      writeLocalFallback(snapshot);
      const ok = await bridge.saveState(snapshot);
      setSaveStatus(ok ? 'saved' : 'error');
    },
    [bridge],
  );

  const persistState = useCallback(
    (nextState: PersistedState, immediate = false) => {
      dirtyRef.current = true;
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      setSaveStatus('saving');

      if (immediate) {
        void flushSave(nextState);
      } else {
        saveTimerRef.current = window.setTimeout(() => {
          saveTimerRef.current = null;
          void flushSave(latestStateRef.current);
        }, 320);
      }
    },
    [flushSave],
  );

  useEffect(() => {
    const onHide = () => {
      if (dirtyRef.current) {
        if (saveTimerRef.current) {
          window.clearTimeout(saveTimerRef.current);
          saveTimerRef.current = null;
        }
        void flushSave(latestStateRef.current);
      }
    };
    window.addEventListener('beforeunload', onHide);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('beforeunload', onHide);
      document.removeEventListener('visibilitychange', onHide);
      onHide();
    };
  }, [flushSave]);

  const refreshSessions = useCallback(
    async (withSubagents = includeSubagents) => {
      setIsRefreshing(true);
      try {
        const res = await bridge.fetchHostSessions(withSubagents);
        const nextExcluded = new Set([...res.archivedSessionIds, ...res.blankSessionIds]);
        setHostSessions(res.sessions);
        setWorkspaces(res.workspaces);
        setExcludedSessionIds(nextExcluded);
        setLiveSessionsTick((n) => n + 1);
        const total = Math.max(
          res.sessions.length,
          bridge.getLiveClientSessions(withSubagents, nextExcluded).length,
        );
        showToast(`已刷新 ${total} 个活跃 DSH 对话`);
      } finally {
        setIsRefreshing(false);
      }
    },
    [bridge, includeSubagents, showToast],
  );

  const { sessionsById, allSessions } = useMemo(() => {
    void liveSessionsTick;
    const liveClient = bridge.getLiveClientSessions(includeSubagents, excludedSessionIds);
    const map = new Map<string, DshSession>();

    for (const [id, s] of Object.entries(state.sessionCache)) {
      map.set(id, s);
    }
    for (const s of hostSessions) {
      map.set(s.id, s);
    }
    for (const s of liveClient) {
      const prev = map.get(s.id);
      map.set(s.id, {
        ...prev,
        ...s,
        title: s.title || prev?.title || '',
        workspaceId: s.workspaceId ?? prev?.workspaceId,
        workspaceTitle: s.workspaceTitle ?? prev?.workspaceTitle,
      });
    }

    const activeIds = new Set<string>([
      ...hostSessions.map((s) => s.id),
      ...liveClient.map((s) => s.id),
    ]);

    const hasRealWorkspaces = workspaces.length > 0;
    const list = (
      activeIds.size > 0
        ? Array.from(activeIds)
            .map((id) => map.get(id)!)
            .filter(Boolean)
        : Array.from(map.values())
    ).filter((s) => {
      if (excludedSessionIds.has(s.id)) return false;
      if (s.blank) return false;
      if (hasRealWorkspaces && !s.workspaceId && !s.title.trim()) return false;
      return true;
    });

    list.sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
    return { sessionsById: map, allSessions: list };
  }, [
    bridge,
    includeSubagents,
    liveSessionsTick,
    hostSessions,
    workspaces,
    excludedSessionIds,
    state.sessionCache,
  ]);

  const activeCanvas = useMemo(
    () => state.canvases.find((c) => c.id === state.activeCanvasId) ?? state.canvases[0],
    [state.canvases, state.activeCanvasId],
  );

  const placedSessionIds = useMemo(
    () =>
      new Set(
        activeCanvas.nodes
          .filter((n) => !isCustomNode(n) && Boolean(n.sessionId))
          .map((n) => n.sessionId!),
      ),
    [activeCanvas.nodes],
  );

  const selectedWorkspaceId = state.preferences?.selectedWorkspaceId ?? 'all';

  const unplacedInSelectedWorkspaceIds = useMemo(() => {
    return allSessions
      .filter((s) => {
        if (placedSessionIds.has(s.id)) return false;
        if (selectedWorkspaceId === '__ungrouped__') return !s.workspaceId;
        if (selectedWorkspaceId !== 'all') return s.workspaceId === selectedWorkspaceId;
        return true;
      })
      .map((s) => s.id);
  }, [allSessions, placedSessionIds, selectedWorkspaceId]);

  const mutateState = useCallback(
    (updater: (prev: PersistedState) => PersistedState, pushHistory = false, immediate = false) => {
      setState((prev) => {
        const next = updater(prev);
        if (pushHistory) {
          setUndoStack((u) => [...u.slice(-39), prev]);
          setRedoStack([]);
        }
        persistState(next, immediate);
        return next;
      });
    },
    [persistState],
  );

  const mutateActiveCanvas = useCallback(
    (updater: (c: Canvas) => Canvas, pushHistory = false) => {
      mutateState(
        (prev) => ({
          ...prev,
          canvases: prev.canvases.map((c) => (c.id === prev.activeCanvasId ? updater(c) : c)),
        }),
        pushHistory,
      );
    },
    [mutateState],
  );

  // Persist chosen workspace immediately so reopening preserves it long-term!
  const handleSelectWorkspaceId = useCallback(
    (workspaceId: string) => {
      mutateState(
        (prev) => ({
          ...prev,
          preferences: {
            ...(prev.preferences ?? {}),
            selectedWorkspaceId: workspaceId,
          },
        }),
        false,
        true,
      );
    },
    [mutateState],
  );

  const handleViewportCommit = useCallback(
    (vp: CanvasViewport) => {
      mutateActiveCanvas((c) => ({ ...c, viewport: vp }), false);
    },
    [mutateActiveCanvas],
  );

  const applyProgrammaticViewport = useCallback(
    (vp: CanvasViewport) => {
      mutateActiveCanvas((c) => ({ ...c, viewport: vp }), false);
      setViewportVersion((v) => v + 1);
    },
    [mutateActiveCanvas],
  );

  const handleFitView = useCallback(() => {
    const el = canvasContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cur = latestStateRef.current.canvases.find(
      (c) => c.id === latestStateRef.current.activeCanvasId,
    );
    if (!cur || (cur.nodes.length === 0 && cur.frames.length === 0)) {
      applyProgrammaticViewport({ x: 80, y: 80, zoom: 1 });
      return;
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const n of cur.nodes) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + n.width);
      maxY = Math.max(maxY, n.y + n.height);
    }
    for (const f of cur.frames) {
      const r = getEffectiveFrameRect(f);
      minX = Math.min(minX, r.x);
      minY = Math.min(minY, r.y);
      maxX = Math.max(maxX, r.x + r.width);
      maxY = Math.max(maxY, r.y + r.height);
    }

    const pad = 64;
    const bw = Math.max(100, maxX - minX);
    const bh = Math.max(100, maxY - minY);
    const rawZoom = Math.max(
      0.3,
      Math.min(1.15, Math.min((rect.width - pad * 2) / bw, (rect.height - pad * 2) / bh)),
    );
    let zoom = Math.round(rawZoom * 100) / 100;
    if (Math.abs(zoom - 1) <= 0.02) zoom = 1;
    const x = Math.round((rect.width - bw * zoom) / 2 - minX * zoom);
    const y = Math.round((rect.height - bh * zoom) / 2 - minY * zoom);
    applyProgrammaticViewport({ x, y, zoom });
  }, [applyProgrammaticViewport]);

  const addSessionNode = useCallback(
    (sessionId: string, worldX?: number, worldY?: number) => {
      const curCanvas =
        latestStateRef.current.canvases.find(
          (c) => c.id === latestStateRef.current.activeCanvasId,
        ) ?? latestStateRef.current.canvases[0];
      const existing = curCanvas.nodes.find((n) => !isCustomNode(n) && n.sessionId === sessionId);
      if (existing) {
        setSelection({ type: 'nodes', ids: [existing.id] });
        setInspectorOpen(true);
        showToast('该对话已在当前画布中，已为你定位');
        return;
      }

      const el = canvasContainerRef.current;
      const vp = curCanvas.viewport;
      let x = worldX;
      let y = worldY;
      if (x === undefined || y === undefined) {
        const cx = el ? (el.clientWidth / 2 - vp.x) / vp.zoom : 240;
        const cy = el ? (el.clientHeight / 2 - vp.y) / vp.zoom : 200;
        const offset = (curCanvas.nodes.length % 6) * 26;
        x = Math.round(cx - DEFAULT_NODE_WIDTH / 2 + offset);
        y = Math.round(cy - DEFAULT_NODE_HEIGHT / 2 + offset);
      }

      const newNode: CanvasNode = {
        id: makeId('node'),
        kind: 'session',
        sessionId,
        x,
        y,
        width: DEFAULT_NODE_WIDTH,
        height: DEFAULT_NODE_HEIGHT,
        frameId: null,
      };

      const snapshot = sessionsById.get(sessionId);

      mutateState((prev) => {
        const nextCache = snapshot
          ? { ...prev.sessionCache, [sessionId]: snapshot }
          : prev.sessionCache;
        return {
          ...prev,
          sessionCache: nextCache,
          canvases: prev.canvases.map((c) => {
            if (c.id !== prev.activeCanvasId) return c;
            const hitFrame = findContainingFrame(newNode, c.frames);
            let nextFrames = c.frames;
            if (hitFrame) {
              newNode.frameId = hitFrame.id;
              nextFrames = c.frames.map((f) =>
                f.id === hitFrame.id ? expandFrameToContainNode(f, newNode) : f,
              );
            }
            return {
              ...c,
              frames: nextFrames,
              nodes: [...c.nodes, newNode],
              updatedAt: new Date().toISOString(),
            };
          }),
        };
      }, true);

      setSelection({ type: 'nodes', ids: [newNode.id] });
      setInspectorOpen(true);
    },
    [sessionsById, mutateState, showToast],
  );

  // Create a Custom Freeform Card (普通卡片 / 思路分析节点)
  const createCustomNodeAt = useCallback(
    (worldX?: number, worldY?: number) => {
      const curCanvas =
        latestStateRef.current.canvases.find(
          (c) => c.id === latestStateRef.current.activeCanvasId,
        ) ?? latestStateRef.current.canvases[0];

      const el = canvasContainerRef.current;
      const vp = curCanvas.viewport;
      let x = worldX;
      let y = worldY;
      if (x === undefined || y === undefined) {
        const cx = el ? (el.clientWidth / 2 - vp.x) / vp.zoom : 240;
        const cy = el ? (el.clientHeight / 2 - vp.y) / vp.zoom : 200;
        const offset = (curCanvas.nodes.length % 6) * 24;
        x = Math.round(cx - DEFAULT_NODE_WIDTH / 2 + offset);
        y = Math.round(cy - DEFAULT_NODE_HEIGHT / 2 + offset);
      }

      const customCount = curCanvas.nodes.filter((n) => isCustomNode(n)).length + 1;
      const newNode: CanvasNode = {
        id: makeId('card'),
        kind: 'custom',
        title: `思路卡片 ${customCount}`,
        content: '',
        color: 'amber',
        status: 'none',
        x: Math.round(x),
        y: Math.round(y),
        width: DEFAULT_NODE_WIDTH,
        height: DEFAULT_NODE_HEIGHT,
        frameId: null,
      };

      mutateActiveCanvas((c) => {
        const hitFrame = findContainingFrame(newNode, c.frames);
        let nextFrames = c.frames;
        if (hitFrame) {
          newNode.frameId = hitFrame.id;
          nextFrames = c.frames.map((f) =>
            f.id === hitFrame.id ? expandFrameToContainNode(f, newNode) : f,
          );
        }
        return {
          ...c,
          frames: nextFrames,
          nodes: [...c.nodes, newNode],
          updatedAt: new Date().toISOString(),
        };
      }, true);

      setSelection({ type: 'nodes', ids: [newNode.id] });
      setInspectorOpen(true);
      showToast('已新建普通卡片（双击标题或正文可直接编辑）');
    },
    [mutateActiveCanvas, showToast],
  );

  const handleUpdateCustomNode = useCallback(
    (
      nodeId: string,
      patch: Partial<Pick<CanvasNode, 'title' | 'content' | 'color' | 'status' | 'width' | 'height'>>,
    ) => {
      mutateActiveCanvas((c) => ({
        ...c,
        nodes: c.nodes.map((n) => (n.id === nodeId ? { ...n, ...patch } : n)),
        updatedAt: new Date().toISOString(),
      }), false);
    },
    [mutateActiveCanvas],
  );

  const handleBatchAddToCanvas = useCallback(
    (sessionIds: string[]) => {
      if (sessionIds.length === 0) return;
      mutateState((prev) => {
        const nextCache = { ...prev.sessionCache };
        for (const id of sessionIds) {
          const s = sessionsById.get(id);
          if (s) nextCache[id] = s;
        }
        return {
          ...prev,
          sessionCache: nextCache,
          canvases: prev.canvases.map((c) => {
            if (c.id !== prev.activeCanvasId) return c;
            const existingSet = new Set(
              c.nodes.filter((n) => !isCustomNode(n) && n.sessionId).map((n) => n.sessionId!),
            );
            const toAdd = sessionIds.filter((id) => !existingSet.has(id));
            if (toAdd.length === 0) return c;

            let baseY = 80;
            for (const n of c.nodes) baseY = Math.max(baseY, n.y + n.height + 50);

            const cols = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(toAdd.length))));
            const added: CanvasNode[] = toAdd.map((sid, i) => ({
              id: makeId('node'),
              kind: 'session',
              sessionId: sid,
              x: 80 + (i % cols) * (DEFAULT_NODE_WIDTH + 48),
              y: baseY + Math.floor(i / cols) * (DEFAULT_NODE_HEIGHT + 36),
              width: DEFAULT_NODE_WIDTH,
              height: DEFAULT_NODE_HEIGHT,
              frameId: null,
            }));

            return {
              ...c,
              nodes: [...c.nodes, ...added],
              updatedAt: new Date().toISOString(),
            };
          }),
        };
      }, true);
      showToast(`已导入 ${sessionIds.length} 个 DSH 对话卡片`);
      window.setTimeout(handleFitView, 60);
    },
    [sessionsById, mutateState, showToast, handleFitView],
  );

  const handleFocusOnCanvas = useCallback(
    (sessionId: string) => {
      const curCanvas =
        latestStateRef.current.canvases.find(
          (c) => c.id === latestStateRef.current.activeCanvasId,
        ) ?? latestStateRef.current.canvases[0];
      const node = curCanvas.nodes.find((n) => !isCustomNode(n) && n.sessionId === sessionId);
      if (!node) return;
      const el = canvasContainerRef.current;
      if (el) {
        const zoom = Math.max(0.8, curCanvas.viewport.zoom);
        const x = Math.round(el.clientWidth / 2 - (node.x + node.width / 2) * zoom);
        const y = Math.round(el.clientHeight / 2 - (node.y + node.height / 2) * zoom);
        applyProgrammaticViewport({ x, y, zoom });
      }
      setSelection({ type: 'nodes', ids: [node.id] });
      setInspectorOpen(true);
    },
    [applyProgrammaticViewport],
  );

  const handleOpenSession = useCallback(
    (sessionId: string) => {
      const ok = bridge.openSession(sessionId);
      if (!ok) {
        showToast('未能自动切换会话，请从 DSH 左侧列表点击打开');
      }
    },
    [bridge, showToast],
  );

  const handleUpdateNote = useCallback(
    (
      sessionId: string,
      patch: {
        customTitle?: string;
        note?: string;
        detail?: string;
        status?: NodeStatus;
        color?: AccentColor;
      },
    ) => {
      mutateState((prev) => {
        const existing = prev.notes[sessionId];
        return {
          ...prev,
          notes: {
            ...prev.notes,
            [sessionId]: {
              sessionId,
              customTitle:
                patch.customTitle !== undefined ? patch.customTitle : existing?.customTitle,
              note: patch.note !== undefined ? patch.note : (existing?.note ?? ''),
              detail: patch.detail !== undefined ? patch.detail : existing?.detail,
              status: patch.status !== undefined ? patch.status : existing?.status,
              color: patch.color !== undefined ? patch.color : existing?.color,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      }, false);
    },
    [mutateState],
  );

  // Double-clicking a conversation card title renames the real DSH session AND updates local state!
  const handleRenameSessionTitle = useCallback(
    (sessionId: string, newTitle: string) => {
      const trimmed = newTitle.trim();
      if (!trimmed) return;

      // Optimistically update local customTitle + cached session displayTitle
      mutateState((prev) => {
        const existingNote = prev.notes[sessionId];
        const existingSess = prev.sessionCache[sessionId];
        return {
          ...prev,
          notes: {
            ...prev.notes,
            [sessionId]: {
              sessionId,
              customTitle: trimmed,
              note: existingNote?.note ?? '',
              detail: existingNote?.detail,
              status: existingNote?.status,
              color: existingNote?.color,
              updatedAt: new Date().toISOString(),
            },
          },
          sessionCache: existingSess
            ? {
                ...prev.sessionCache,
                [sessionId]: { ...existingSess, title: trimmed, displayTitle: trimmed },
              }
            : prev.sessionCache,
        };
      }, false);

      setHostSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, title: trimmed, displayTitle: trimmed } : s)),
      );

      void bridge.renameSession(sessionId, trimmed).then((res) => {
        if (res.ok) {
          showToast(`已重命名对话为「${trimmed}」`);
        } else {
          showToast('已更新画布标题（同步到 DSH 失败：' + (res.error ?? '未知错误') + '）');
        }
      });
    },
    [bridge, mutateState, showToast],
  );

  const wrapNodeIdsInFrame = useCallback(
    (nodeIds: string[]) => {
      const curCanvas =
        latestStateRef.current.canvases.find(
          (c) => c.id === latestStateRef.current.activeCanvasId,
        ) ?? latestStateRef.current.canvases[0];
      const selectedNodes = curCanvas.nodes.filter((n) => nodeIds.includes(n.id));

      let bounds = computeFrameBoundsForNodes(selectedNodes);
      if (selectedNodes.length === 0) {
        const el = canvasContainerRef.current;
        const vp = curCanvas.viewport;
        const cx = el ? (el.clientWidth / 2 - vp.x) / vp.zoom : 260;
        const cy = el ? (el.clientHeight / 2 - vp.y) / vp.zoom : 220;
        bounds = {
          x: Math.round(cx - 170),
          y: Math.round(cy - 120),
          width: 340,
          height: 240,
        };
      }

      const frameIndex = curCanvas.frames.length + 1;
      const newFrame: CanvasFrame = {
        id: makeId('frame'),
        title: `并行阶段 ${frameIndex}`,
        note: '',
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height,
        color: 'violet',
        collapsed: false,
      };

      const idSet = new Set(nodeIds);
      mutateActiveCanvas((c) => ({
        ...c,
        frames: [...c.frames, newFrame],
        nodes: c.nodes.map((n) => (idSet.has(n.id) ? { ...n, frameId: newFrame.id } : n)),
        updatedAt: new Date().toISOString(),
      }), true);

      setSelection({ type: 'frame', id: newFrame.id });
      setInspectorOpen(true);
      showToast(
        selectedNodes.length > 0
          ? `已将 ${selectedNodes.length} 个并行卡片套入外框「${newFrame.title}」`
          : `已新建并行外框「${newFrame.title}」，可将卡片拖入其中`,
      );
    },
    [mutateActiveCanvas, showToast],
  );

  const handleCreateOrWrapFrame = useCallback(() => {
    const selectedIds = selection.type === 'nodes' ? selection.ids : [];
    wrapNodeIdsInFrame(selectedIds);
  }, [selection, wrapNodeIdsInFrame]);

  const handleCreateFrameAt = useCallback(
    (worldX: number, worldY: number) => {
      const curCanvas =
        latestStateRef.current.canvases.find(
          (c) => c.id === latestStateRef.current.activeCanvasId,
        ) ?? latestStateRef.current.canvases[0];
      const newFrame: CanvasFrame = {
        id: makeId('frame'),
        title: `并行阶段 ${curCanvas.frames.length + 1}`,
        note: '',
        x: Math.round(worldX),
        y: Math.round(worldY),
        width: 340,
        height: 240,
        color: 'violet',
        collapsed: false,
      };
      mutateActiveCanvas((c) => ({
        ...c,
        frames: [...c.frames, newFrame],
        updatedAt: new Date().toISOString(),
      }), true);
      setSelection({ type: 'frame', id: newFrame.id });
      setInspectorOpen(true);
    },
    [mutateActiveCanvas],
  );

  const handleRemoveNodes = useCallback(
    (nodeIds: string[]) => {
      const idSet = new Set(nodeIds);
      mutateActiveCanvas((c) => ({
        ...c,
        nodes: c.nodes.filter((n) => !idSet.has(n.id)),
        edges: c.edges.filter(
          (e) =>
            !(e.sourceType === 'node' && idSet.has(e.sourceId)) &&
            !(e.targetType === 'node' && idSet.has(e.targetId)),
        ),
        updatedAt: new Date().toISOString(),
      }), true);
      setSelection({ type: 'none' });
    },
    [mutateActiveCanvas],
  );

  const handleDetachNodeFromFrame = useCallback(
    (nodeId: string) => {
      mutateActiveCanvas((c) => ({
        ...c,
        nodes: c.nodes.map((n) => (n.id === nodeId ? { ...n, frameId: null } : n)),
        updatedAt: new Date().toISOString(),
      }), true);
    },
    [mutateActiveCanvas],
  );

  const handleUpdateFrame = useCallback(
    (frameId: string, patch: Partial<CanvasFrame>) => {
      mutateActiveCanvas((c) => ({
        ...c,
        frames: c.frames.map((f) => (f.id === frameId ? { ...f, ...patch } : f)),
        updatedAt: new Date().toISOString(),
      }), false);
    },
    [mutateActiveCanvas],
  );

  const handleArrangeFrame = useCallback(
    (frameId: string, direction: 'auto' | 'vertical' | 'horizontal') => {
      mutateActiveCanvas((c) => {
        const frame = c.frames.find((f) => f.id === frameId);
        if (!frame) return c;
        const members = c.nodes.filter((n) => n.frameId === frameId);
        if (direction === 'auto') {
          const arranged = layoutFrameSubgraph(frame, members, c.edges);
          const byId = new Map(arranged.nodes.map((n) => [n.id, n]));
          return {
            ...c,
            frames: c.frames.map((f) => (f.id === frameId ? { ...arranged.frame, collapsed: false } : f)),
            nodes: c.nodes.map((n) => byId.get(n.id) ?? n),
            edges: c.edges.map((e) => {
              const ov = arranged.edgePortOverrides.get(e.id);
              return ov ? { ...e, sourcePort: ov.sourcePort, targetPort: ov.targetPort } : e;
            }),
            updatedAt: new Date().toISOString(),
          };
        }
        const arranged = arrangeFrameMembers(frame, members, direction);
        const byId = new Map(arranged.nodes.map((n) => [n.id, n]));
        return {
          ...c,
          frames: c.frames.map((f) => (f.id === frameId ? arranged.frame : f)),
          nodes: c.nodes.map((n) => byId.get(n.id) ?? n),
          updatedAt: new Date().toISOString(),
        };
      }, true);
    },
    [mutateActiveCanvas],
  );

  const handleUngroupFrame = useCallback(
    (frameId: string) => {
      mutateActiveCanvas((c) => ({
        ...c,
        frames: c.frames.filter((f) => f.id !== frameId),
        nodes: c.nodes.map((n) => (n.frameId === frameId ? { ...n, frameId: null } : n)),
        edges: c.edges.filter(
          (e) =>
            !(e.sourceType === 'frame' && e.sourceId === frameId) &&
            !(e.targetType === 'frame' && e.targetId === frameId),
        ),
        updatedAt: new Date().toISOString(),
      }), true);
      setSelection({ type: 'none' });
      showToast('已解散外框，卡片已保留');
    },
    [mutateActiveCanvas, showToast],
  );

  const handleDeleteFrameWithNodes = useCallback(
    (frameId: string) => {
      mutateActiveCanvas((c) => {
        const memberIds = new Set(c.nodes.filter((n) => n.frameId === frameId).map((n) => n.id));
        return {
          ...c,
          frames: c.frames.filter((f) => f.id !== frameId),
          nodes: c.nodes.filter((n) => !memberIds.has(n.id)),
          edges: c.edges.filter(
            (e) =>
              !(e.sourceType === 'frame' && e.sourceId === frameId) &&
              !(e.targetType === 'frame' && e.targetId === frameId) &&
              !(e.sourceType === 'node' && memberIds.has(e.sourceId)) &&
              !(e.targetType === 'node' && memberIds.has(e.targetId)),
          ),
          updatedAt: new Date().toISOString(),
        };
      }, true);
      setSelection({ type: 'none' });
    },
    [mutateActiveCanvas],
  );

  const handleUpdateEdge = useCallback(
    (edgeId: string, patch: Partial<CanvasEdge>) => {
      mutateActiveCanvas((c) => ({
        ...c,
        edges: c.edges.map((e) => (e.id === edgeId ? { ...e, ...patch } : e)),
        updatedAt: new Date().toISOString(),
      }), false);
    },
    [mutateActiveCanvas],
  );

  const handleReverseEdge = useCallback(
    (edgeId: string) => {
      mutateActiveCanvas((c) => ({
        ...c,
        edges: c.edges.map((e) =>
          e.id === edgeId
            ? {
                ...e,
                sourceType: e.targetType,
                sourceId: e.targetId,
                sourcePort: e.targetPort,
                targetType: e.sourceType,
                targetId: e.sourceId,
                targetPort: e.sourcePort,
              }
            : e,
        ),
        updatedAt: new Date().toISOString(),
      }), true);
    },
    [mutateActiveCanvas],
  );

  const handleDeleteEdge = useCallback(
    (edgeId: string) => {
      mutateActiveCanvas((c) => ({
        ...c,
        edges: c.edges.filter((e) => e.id !== edgeId),
        updatedAt: new Date().toISOString(),
      }), true);
      setSelection({ type: 'none' });
    },
    [mutateActiveCanvas],
  );

  const handleAutoLayout = useCallback(() => {
    mutateActiveCanvas((c) => autoLayoutCanvas(c), true);
    window.setTimeout(handleFitView, 40);
    showToast('已按流程层级与并行外框自动排版');
  }, [mutateActiveCanvas, handleFitView, showToast]);

  const handleUndo = useCallback(() => {
    setUndoStack((u) => {
      if (u.length === 0) return u;
      const previous = u[u.length - 1];
      setRedoStack((r) => [...r, latestStateRef.current]);
      setState(previous);
      persistState(previous);
      setViewportVersion((v) => v + 1);
      return u.slice(0, -1);
    });
  }, [persistState]);

  const handleRedo = useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const next = r[r.length - 1];
      setUndoStack((u) => [...u, latestStateRef.current]);
      setState(next);
      persistState(next);
      setViewportVersion((v) => v + 1);
      return r.slice(0, -1);
    });
  }, [persistState]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if (e.key === 'Escape') {
        setSelection({ type: 'none' });
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleFitView();
        return;
      }

      if ((e.key === 'n' || e.key === 'N') && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        createCustomNodeAt();
        return;
      }

      if (e.key === 'g' || e.key === 'G') {
        if (selection.type === 'nodes' && selection.ids.length > 0) {
          e.preventDefault();
          handleCreateOrWrapFrame();
        }
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete') {
        if (selection.type === 'edge') {
          e.preventDefault();
          handleDeleteEdge(selection.id);
        } else if (selection.type === 'nodes' && selection.ids.length > 0) {
          e.preventDefault();
          handleRemoveNodes(selection.ids);
        } else if (selection.type === 'frame') {
          e.preventDefault();
          handleUngroupFrame(selection.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    selection,
    handleUndo,
    handleRedo,
    handleFitView,
    createCustomNodeAt,
    handleCreateOrWrapFrame,
    handleDeleteEdge,
    handleRemoveNodes,
    handleUngroupFrame,
  ]);

  const openPrompt = useCallback(
    (title: string, placeholder: string, initial: string, onConfirm: (v: string) => void) => {
      setPromptDraft(initial);
      setPromptModal({ title, placeholder, initial, onConfirm });
    },
    [],
  );

  const handleCreateCanvas = useCallback(() => {
    openPrompt('新建任务画布', '例如：重构认证系统 / 性能优化任务', '', (val) => {
      const name = val.trim();
      if (!name) return;
      const nc = createEmptyCanvas(name);
      mutateState(
        (prev) => ({
          ...prev,
          activeCanvasId: nc.id,
          canvases: [...prev.canvases, nc],
        }),
        true,
        true,
      );
      setSelection({ type: 'none' });
      showToast(`已创建画布「${name}」`);
    });
  }, [openPrompt, mutateState, showToast]);

  const handleRenameCanvas = useCallback(() => {
    openPrompt('重命名画布', '输入新的画布名称', activeCanvas.name, (val) => {
      const name = val.trim();
      if (!name) return;
      mutateActiveCanvas((c) => ({ ...c, name, updatedAt: new Date().toISOString() }), true);
    });
  }, [openPrompt, activeCanvas.name, mutateActiveCanvas]);

  const handleDeleteCanvas = useCallback(() => {
    if (latestStateRef.current.canvases.length <= 1) return;
    mutateState(
      (prev) => {
        const remaining = prev.canvases.filter((c) => c.id !== prev.activeCanvasId);
        return {
          ...prev,
          canvases: remaining,
          activeCanvasId: remaining[0].id,
        };
      },
      true,
      true,
    );
    setSelection({ type: 'none' });
    showToast('已删除画布');
  }, [mutateState, showToast]);

  const handleExportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(latestStateRef.current, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dsh-conversation-flow-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出画布数据 JSON');
  }, [showToast]);

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PersistedState;
        if (!parsed || !Array.isArray(parsed.canvases) || parsed.canvases.length === 0) {
          throw new Error('无效的画布文件格式');
        }
        mutateState(() => parsed, true, true);
        setViewportVersion((v) => v + 1);
        setSelection({ type: 'none' });
        showToast(`已导入 ${parsed.canvases.length} 个画布`);
      } catch (err) {
        showToast('导入失败：' + (err instanceof Error ? err.message : String(err)));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCreateSessionSubmit = async () => {
    setCreatingSess(true);
    try {
      const res = await bridge.createSession({
        title: newSessTitle.trim() || undefined,
        cwd: newSessCwd.trim() || undefined,
      });
      if (res.session) {
        const created = res.session;
        setHostSessions((prev) => [created, ...prev]);
        mutateState((prev) => {
          const nextNotes = { ...prev.notes };
          if (newSessNote.trim()) {
            nextNotes[created.id] = {
              sessionId: created.id,
              note: newSessNote.trim(),
              updatedAt: new Date().toISOString(),
            };
          }
          return {
            ...prev,
            notes: nextNotes,
            sessionCache: { ...prev.sessionCache, [created.id]: created },
          };
        }, false);
        addSessionNode(created.id);
        setCreateModal(false);
        setNewSessNote('');
        setNewSessTitle('');
        setNewSessCwd('');
        showToast('已创建新 DSH 对话并添加到画布');
      } else {
        showToast('创建失败：' + (res.error ?? '未知错误'));
      }
    } finally {
      setCreatingSess(false);
    }
  };

  const handleCopyText = useCallback(
    (text: string, label: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(
          () => showToast(label),
          () => showToast('复制失败'),
        );
      }
    },
    [showToast],
  );

  const handleQuickEditNote = useCallback((sessionId: string) => {
    const cur =
      latestStateRef.current.canvases.find(
        (c) => c.id === latestStateRef.current.activeCanvasId,
      ) ?? latestStateRef.current.canvases[0];
    const placed = cur.nodes.find((n) => !isCustomNode(n) && n.sessionId === sessionId);
    if (placed) {
      setSelection({ type: 'nodes', ids: [placed.id] });
    } else {
      setSelection({ type: 'noteOnly', sessionId });
    }
    setInspectorOpen(true);
  }, []);

  const handleSelectCanvas = useCallback(
    (id: string) => {
      mutateState((prev) => ({ ...prev, activeCanvasId: id }), false);
      setSelection({ type: 'none' });
    },
    [mutateState],
  );

  const handleToggleSidebar = useCallback(() => setSidebarOpen((v) => !v), []);
  const handleToggleInspector = useCallback(() => setInspectorOpen((v) => !v), []);
  const handleImportClick = useCallback(() => fileInputRef.current?.click(), []);
  const handleOpenCreateModal = useCallback(() => setCreateModal(true), []);
  const handleCreateCustomNodeDefault = useCallback(() => createCustomNodeAt(), [createCustomNodeAt]);
  const handleToggleSubagents = useCallback(() => {
    setIncludeSubagents((prev) => {
      const next = !prev;
      void refreshSessions(next);
      return next;
    });
  }, [refreshSessions]);

  return (
    <div className="cf-root">
      <TopBar
        canvases={state.canvases}
        activeCanvas={activeCanvas}
        sidebarOpen={sidebarOpen}
        inspectorOpen={inspectorOpen}
        selectedNodeCount={selection.type === 'nodes' ? selection.ids.length : 0}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        saveStatus={saveStatus}
        onToggleSidebar={handleToggleSidebar}
        onToggleInspector={handleToggleInspector}
        onSelectCanvas={handleSelectCanvas}
        onCreateCanvas={handleCreateCanvas}
        onRenameCanvas={handleRenameCanvas}
        onDeleteCanvas={handleDeleteCanvas}
        onCreateCustomNode={handleCreateCustomNodeDefault}
        onCreateFrame={handleCreateOrWrapFrame}
        onAutoLayout={handleAutoLayout}
        onFitView={handleFitView}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onExportJson={handleExportJson}
        onImportJson={handleImportClick}
      />

      <div className="cf-main">
        {sidebarOpen && (
          <Sidebar
            sessions={allSessions}
            workspaces={workspaces}
            selectedWorkspaceId={selectedWorkspaceId}
            onSelectWorkspaceId={handleSelectWorkspaceId}
            notes={state.notes}
            placedSessionIds={placedSessionIds}
            includeSubagents={includeSubagents}
            isRefreshing={isRefreshing}
            onToggleIncludeSubagents={handleToggleSubagents}
            onRefresh={() => void refreshSessions(includeSubagents)}
            onAddToCanvas={(id) => addSessionNode(id)}
            onBatchAddToCanvas={handleBatchAddToCanvas}
            onFocusOnCanvas={handleFocusOnCanvas}
            onQuickEditNote={handleQuickEditNote}
            onOpenSession={handleOpenSession}
            onOpenCreateModal={handleOpenCreateModal}
          />
        )}

        <FlowCanvas
          canvas={activeCanvas}
          viewportVersion={viewportVersion}
          sessionsById={sessionsById}
          notes={state.notes}
          selection={selection}
          unplacedCount={unplacedInSelectedWorkspaceIds.length}
          onSelect={(sel) => {
            setSelection(sel);
            if (sel.type !== 'none') setInspectorOpen(true);
          }}
          onViewportCommit={handleViewportCommit}
          onCommitCanvas={mutateActiveCanvas}
          onRenameSessionTitle={handleRenameSessionTitle}
          onUpdateNoteText={(sid, noteText) => handleUpdateNote(sid, { note: noteText })}
          onUpdateCustomNode={handleUpdateCustomNode}
          onCreateCustomNodeAt={createCustomNodeAt}
          onOpenSession={handleOpenSession}
          onWrapSelectedNodes={handleCreateOrWrapFrame}
          onWrapNodeIds={wrapNodeIdsInFrame}
          onCreateFrameAt={handleCreateFrameAt}
          onRemoveNodes={handleRemoveNodes}
          onDetachNodeFromFrame={handleDetachNodeFromFrame}
          onArrangeFrame={handleArrangeFrame}
          onUngroupFrame={handleUngroupFrame}
          onDeleteFrameWithNodes={handleDeleteFrameWithNodes}
          onUpdateEdge={handleUpdateEdge}
          onReverseEdge={handleReverseEdge}
          onDeleteEdge={handleDeleteEdge}
          onDropSession={(sid, wx, wy) => addSessionNode(sid, wx, wy)}
          onImportAllUnplaced={() => handleBatchAddToCanvas(unplacedInSelectedWorkspaceIds)}
          onAutoLayout={handleAutoLayout}
          onFitView={handleFitView}
          containerRef={canvasContainerRef}
        />

        {inspectorOpen && (
          <Inspector
            canvas={activeCanvas}
            selection={selection}
            sessionsById={sessionsById}
            notes={state.notes}
            onClose={() => setInspectorOpen(false)}
            onUpdateNote={handleUpdateNote}
            onRenameSessionTitle={handleRenameSessionTitle}
            onUpdateCustomNode={handleUpdateCustomNode}
            onOpenSession={handleOpenSession}
            onRemoveNodes={handleRemoveNodes}
            onDetachNodeFromFrame={handleDetachNodeFromFrame}
            onUpdateFrame={handleUpdateFrame}
            onArrangeFrame={handleArrangeFrame}
            onUngroupFrame={handleUngroupFrame}
            onDeleteFrameWithNodes={handleDeleteFrameWithNodes}
            onSelectNode={(nodeId) => setSelection({ type: 'nodes', ids: [nodeId] })}
            onUpdateEdge={handleUpdateEdge}
            onReverseEdge={handleReverseEdge}
            onDeleteEdge={handleDeleteEdge}
            onWrapSelectedNodes={handleCreateOrWrapFrame}
            onCopyText={handleCopyText}
          />
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        style={{ display: 'none' }}
        onChange={handleImportFileChange}
      />

      {promptModal && (
        <div className="cf-modal-backdrop" onClick={() => setPromptModal(null)}>
          <div className="cf-modal" onClick={(e) => e.stopPropagation()}>
            <h4>{promptModal.title}</h4>
            <input
              className="cf-input"
              autoFocus
              placeholder={promptModal.placeholder}
              value={promptDraft}
              onChange={(e) => setPromptDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  promptModal.onConfirm(promptDraft);
                  setPromptModal(null);
                }
                if (e.key === 'Escape') setPromptModal(null);
              }}
            />
            <div className="cf-modal-actions">
              <button className="cf-btn cf-btn-outline" onClick={() => setPromptModal(null)}>
                取消
              </button>
              <button
                className="cf-btn cf-btn-primary"
                onClick={() => {
                  promptModal.onConfirm(promptDraft);
                  setPromptModal(null);
                }}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {createModal && (
        <div className="cf-modal-backdrop" onClick={() => setCreateModal(false)}>
          <div className="cf-modal" onClick={(e) => e.stopPropagation()}>
            <h4>新建 DSH 对话并添加到画布</h4>
            <div className="cf-field">
              <div className="cf-field-label">对话名称（标题，可选）</div>
              <input
                className="cf-input"
                autoFocus
                placeholder="例如：排查接口超时问题（留空由 DSH 自动生成）"
                value={newSessTitle}
                onChange={(e) => setNewSessTitle(e.target.value)}
              />
            </div>
            <div className="cf-field">
              <div className="cf-field-label">卡片备注（显示在标题下方，可选）</div>
              <input
                className="cf-input"
                placeholder="例如：重点检查重试超时配置与连接池"
                value={newSessNote}
                onChange={(e) => setNewSessNote(e.target.value)}
              />
            </div>
            <div className="cf-field">
              <div className="cf-field-label">工作目录（可选）</div>
              <input
                className="cf-input"
                placeholder="例如：/Users/you/project（留空使用默认目录）"
                value={newSessCwd}
                onChange={(e) => setNewSessCwd(e.target.value)}
              />
            </div>
            <div className="cf-modal-actions">
              <button
                className="cf-btn cf-btn-outline"
                onClick={() => setCreateModal(false)}
                disabled={creatingSess}
              >
                取消
              </button>
              <button
                className="cf-btn cf-btn-primary"
                onClick={() => void handleCreateSessionSubmit()}
                disabled={creatingSess}
              >
                {creatingSess ? '创建中...' : '创建并加入画布'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="cf-toast">{toast}</div>}
    </div>
  );
};
