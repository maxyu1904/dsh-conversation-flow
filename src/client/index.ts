import React from 'react';
import { App, type DshClientBridge } from '../ui/App.js';
import type { DshSession, DshWorkspace, PersistedState } from '../shared/types.js';

declare const __CF_INLINE_CSS__: string;

export const name = 'conversation-flow';
export const inject = ['slots'];

const PANEL_ID = 'conversation-flow';

interface SlotDescriptor {
  name: string;
  id?: string;
  key?: string;
  order?: number;
  label?: () => string;
}

interface SlotsServiceLike {
  inject(slotName: string, factory: () => void | (() => void)): () => void;
  register(descriptor: SlotDescriptor, component: React.FC<any>): () => void;
}

interface SnapshotStoreLike<T> {
  getSnapshot(): T;
  subscribe(listener: () => void): () => void;
}

interface ClientSessionRecord {
  id?: string;
  sessionId?: string;
  title?: string;
  displayTitle?: string;
  cwd?: string;
  origin?: string;
  running?: boolean;
  blank?: boolean;
  archived?: boolean;
  archivedAt?: string | number | null;
  createdAt?: string | number;
  updatedAt?: string | number;
}

interface SessionsServiceLike {
  list?: SnapshotStoreLike<{ byId?: Record<string, ClientSessionRecord>; ids?: string[] }>;
  select?(sessionId: string): void;
  open?(sessionId: string): void;
}

interface LayoutServiceLike {
  panelInfo?: SnapshotStoreLike<{ activePanelId?: string | null }>;
  selectPanel?(panelId: string | null): void;
}

interface UiWorkspaceServiceLike {
  openSession?(sessionId: string): void;
  archivedSessionIds?: Iterable<string>;
  state?: SnapshotStoreLike<{ archivedSessionIds?: Iterable<string> }>;
}

interface LocaleServiceLike {
  getSnapshot?(): { active?: string };
}

interface ClientContextLike {
  slots: SlotsServiceLike;
  inject?(deps: string[], callback: (scoped: ClientContextLike) => void): void;
  effect(callback: () => void | (() => void), label?: string): void;
  get?<T = unknown>(serviceName: string): T | undefined;
  sessions?: SessionsServiceLike;
  layout?: LayoutServiceLike;
  uiWorkspace?: UiWorkspaceServiceLike;
  locale?: LocaleServiceLike;
}

function apiUrl(routePath: string): string {
  const relative = routePath.replace(/^\/+/, '');
  if (typeof document === 'undefined') return `/${relative}`;
  try {
    return new URL(relative, document.baseURI).toString();
  } catch {
    return `/${relative}`;
  }
}

function toIsoTime(v: string | number | undefined): string | undefined {
  if (v === undefined || v === null || v === '') return undefined;
  if (typeof v === 'number') {
    const ms = v > 1e12 ? v : v * 1000;
    return new Date(ms).toISOString();
  }
  return String(v);
}

function readClientArchivedIds(ctx: ClientContextLike): Set<string> {
  const archived = new Set<string>();
  const wsCandidates = [
    ctx.get?.<UiWorkspaceServiceLike>('uiWorkspace') ?? ctx.uiWorkspace,
    ctx.get?.<UiWorkspaceServiceLike>('workspaces'),
    ctx.get?.<UiWorkspaceServiceLike>('workspace'),
  ];
  for (const svc of wsCandidates) {
    if (!svc) continue;
    try {
      const direct = svc.archivedSessionIds;
      if (direct) {
        for (const id of direct) if (typeof id === 'string') archived.add(id);
      }
      const snap = svc.state?.getSnapshot?.();
      if (snap?.archivedSessionIds) {
        for (const id of snap.archivedSessionIds) if (typeof id === 'string') archived.add(id);
      }
    } catch {
      // ignore
    }
  }
  return archived;
}

function readClientSessions(
  ctx: ClientContextLike,
  includeSubagents: boolean,
  excludedIds: Set<string>,
): DshSession[] {
  const sessionsSvc = ctx.get?.<SessionsServiceLike>('sessions') ?? ctx.sessions;
  const snap = sessionsSvc?.list?.getSnapshot?.();
  const byId = snap?.byId;
  if (!byId || typeof byId !== 'object') return [];

  const clientArchived = readClientArchivedIds(ctx);
  const result: DshSession[] = [];
  for (const [key, item] of Object.entries(byId)) {
    if (!item || typeof item !== 'object') continue;
    const id = item.id || item.sessionId || key;
    if (
      excludedIds.has(id) ||
      clientArchived.has(id) ||
      item.archived === true ||
      item.blank === true ||
      (item.archivedAt !== undefined && item.archivedAt !== null && item.archivedAt !== '')
    ) {
      continue;
    }
    if (!includeSubagents && (item.origin === 'subagent' || item.origin === 'side')) continue;
    const cwd = typeof item.cwd === 'string' ? item.cwd : undefined;
    const cwdBase = cwd ? cwd.replace(/[/\\]+$/, '').split(/[/\\]/).pop() : undefined;
    const rawTitle = (item.title ?? '').trim();
    const displayTitle =
      (item.displayTitle ?? '').trim() || rawTitle || cwdBase || `会话 ${id.slice(0, 8)}`;

    result.push({
      id,
      title: rawTitle,
      displayTitle,
      cwd,
      origin: item.origin,
      running: Boolean(item.running),
      blank: Boolean(item.blank),
      createdAt: toIsoTime(item.createdAt),
      updatedAt: toIsoTime(item.updatedAt),
    });
  }
  return result;
}

function FlowNavIcon({ size = 16 }: { size?: number }) {
  return React.createElement(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.85,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
    },
    React.createElement('rect', { x: 2, y: 8.5, width: 5, height: 7, rx: 1.5 }),
    React.createElement('rect', {
      x: 9.5,
      y: 3,
      width: 6.5,
      height: 18,
      rx: 2,
      strokeDasharray: '3 2',
    }),
    React.createElement('rect', { x: 18.5, y: 8.5, width: 3.5, height: 7, rx: 1.2 }),
    React.createElement('path', { d: 'M7 12h2.5M16 12h2.5' }),
  );
}

function CloseIcon({ size = 13 }: { size?: number }) {
  return React.createElement(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.2,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
    },
    React.createElement('path', { d: 'M18 6 6 18M6 6l12 12' }),
  );
}

class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return React.createElement(
        'div',
        { style: { padding: 24, color: 'var(--dsw-alias-state-error-primary, #ef4444)' } },
        React.createElement('h3', null, 'Conversation Flow 渲染异常'),
        React.createElement(
          'pre',
          { style: { whiteSpace: 'pre-wrap', fontSize: 12 } },
          this.state.error.message,
        ),
      );
    }
    return this.props.children;
  }
}

function getNavLabel(ctx: ClientContextLike): string {
  const locale = ctx.get?.<LocaleServiceLike>('locale') ?? ctx.locale;
  const active = locale?.getSnapshot?.()?.active ?? '';
  if (active.toLowerCase().startsWith('en')) return 'Flow Canvas';
  return '对话画布';
}

export function apply(ctx: ClientContextLike): void {
  // 1. Mount scoped CSS inside document.head, cleaned up on plugin dispose
  ctx.effect(() => {
    if (typeof document === 'undefined') return;
    const style = document.createElement('style');
    style.dataset.dshConversationFlow = 'true';
    style.textContent = typeof __CF_INLINE_CSS__ === 'string' ? __CF_INLINE_CSS__ : '';
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  }, 'conversation-flow: styles');

  // Acquire layout service reactively (same pattern as dshmarket)
  let layoutRef: LayoutServiceLike | undefined = ctx.get?.<LayoutServiceLike>('layout') ?? ctx.layout;
  if (typeof ctx.inject === 'function') {
    ctx.inject(['layout'], (scoped) => {
      layoutRef = scoped.get?.<LayoutServiceLike>('layout') ?? scoped.layout;
    });
  }

  const getLayout = () => layoutRef ?? ctx.get?.<LayoutServiceLike>('layout') ?? ctx.layout;

  // Track when user jumped from Canvas -> Conversation so header button can highlight cleanly
  let openedFromCanvasSessionId: string | null = null;
  const navListeners = new Set<() => void>();
  const notifyNav = () => {
    for (const fn of navListeners) fn();
  };

  const openCanvasPanel = () => {
    openedFromCanvasSessionId = null;
    notifyNav();
    const layout = getLayout();
    if (typeof layout?.selectPanel === 'function') {
      layout.selectPanel(PANEL_ID);
      return;
    }
    // DOM fallback: trigger sidebar panellist button if layout service wasn't injected
    if (typeof document !== 'undefined') {
      const btn = document.querySelector(
        `[data-panel-id="${PANEL_ID}"], [data-slot-id="${PANEL_ID}"]`,
      ) as HTMLElement | null;
      btn?.click();
    }
  };

  const bridge: DshClientBridge = {
    async loadState(): Promise<PersistedState | null> {
      try {
        const res = await fetch(apiUrl('/conversation-flow/state'), { method: 'GET' });
        if (!res.ok) return null;
        const data = (await res.json()) as { ok?: boolean; state?: PersistedState };
        return data?.state ?? null;
      } catch {
        return null;
      }
    },

    async saveState(state: PersistedState): Promise<boolean> {
      try {
        const res = await fetch(apiUrl('/conversation-flow/state'), {
          method: 'PUT',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ state }),
        });
        return res.ok;
      } catch {
        return false;
      }
    },

    async fetchHostSessions(includeSubagents: boolean): Promise<{
      sessions: DshSession[];
      workspaces: DshWorkspace[];
      archivedSessionIds: string[];
      blankSessionIds: string[];
    }> {
      try {
        const qs = includeSubagents ? '?includeSubagents=1' : '';
        const res = await fetch(apiUrl(`/conversation-flow/sessions${qs}`), { method: 'GET' });
        if (!res.ok) {
          return { sessions: [], workspaces: [], archivedSessionIds: [], blankSessionIds: [] };
        }
        const data = (await res.json()) as {
          sessions?: DshSession[];
          workspaces?: DshWorkspace[];
          archivedSessionIds?: string[];
          blankSessionIds?: string[];
        };
        return {
          sessions: Array.isArray(data?.sessions) ? data.sessions : [],
          workspaces: Array.isArray(data?.workspaces) ? data.workspaces : [],
          archivedSessionIds: Array.isArray(data?.archivedSessionIds)
            ? data.archivedSessionIds
            : [],
          blankSessionIds: Array.isArray(data?.blankSessionIds) ? data.blankSessionIds : [],
        };
      } catch {
        return { sessions: [], workspaces: [], archivedSessionIds: [], blankSessionIds: [] };
      }
    },

    getLiveClientSessions(includeSubagents: boolean, excludedIds: Set<string>): DshSession[] {
      return readClientSessions(ctx, includeSubagents, excludedIds);
    },

    subscribeLiveClientSessions(listener: () => void): () => void {
      const sessionsSvc = ctx.get?.<SessionsServiceLike>('sessions') ?? ctx.sessions;
      if (typeof sessionsSvc?.list?.subscribe === 'function') {
        return sessionsSvc.list.subscribe(listener);
      }
      return () => {};
    },

    async createSession(params: { title?: string; cwd?: string }) {
      try {
        const res = await fetch(apiUrl('/conversation-flow/sessions'), {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(params),
        });
        const data = (await res.json()) as { session?: DshSession; error?: string };
        if (!res.ok) return { error: data?.error || `HTTP ${res.status}` };
        return { session: data.session };
      } catch (err: unknown) {
        return { error: err instanceof Error ? err.message : String(err) };
      }
    },

    async renameSession(sessionId: string, title: string) {
      try {
        const res = await fetch(apiUrl('/conversation-flow/sessions/rename'), {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ sessionId, title }),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data?.ok) {
          return { ok: false, error: data?.error || `HTTP ${res.status}` };
        }
        return { ok: true };
      } catch (err: unknown) {
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    },

    openSession(sessionId: string): boolean {
      const layout = getLayout();
      const uiWorkspace = ctx.get?.<UiWorkspaceServiceLike>('uiWorkspace') ?? ctx.uiWorkspace;
      const sessionsSvc = ctx.get?.<SessionsServiceLike>('sessions') ?? ctx.sessions;

      openedFromCanvasSessionId = sessionId;
      notifyNav();

      try {
        if (layout?.panelInfo?.getSnapshot?.().activePanelId === PANEL_ID) {
          layout.selectPanel?.(null);
        }
      } catch {
        // ignore panel close error
      }

      if (typeof uiWorkspace?.openSession === 'function') {
        uiWorkspace.openSession(sessionId);
        return true;
      }
      if (typeof sessionsSvc?.select === 'function') {
        sessionsSvc.select(sessionId);
        return true;
      }
      if (typeof sessionsSvc?.open === 'function') {
        sessionsSvc.open(sessionId);
        return true;
      }
      return false;
    },
  };

  const CanvasPanel: React.FC = () =>
    React.createElement(
      'div',
      {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
        },
      },
      React.createElement(CanvasErrorBoundary, null, React.createElement(App, { bridge })),
    );

  // 2. Register full-page canvas in `main` + navigation row in `sidebar.panellist`
  ctx.effect(() => {
    return ctx.slots.inject('sidebar.panellist', () => {
      const offPanel = ctx.slots.register(
        {
          name: 'main',
          key: PANEL_ID,
        },
        CanvasPanel,
      );

      const offRow = ctx.slots.register(
        {
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 15,
          label: () => getNavLabel(ctx),
        },
        (owner?: { size?: number }) => React.createElement(FlowNavIcon, { size: owner?.size ?? 16 }),
      );

      return () => {
        try {
          const layout = getLayout();
          if (layout?.panelInfo?.getSnapshot?.().activePanelId === PANEL_ID) {
            layout.selectPanel?.(null);
          }
        } catch {
          // ignore
        }
        if (typeof offRow === 'function') offRow();
        if (typeof offPanel === 'function') offPanel();
      };
    });
  }, 'conversation-flow: sidebar.panellist & main panel');

  // 3. Register a quick "返回画布" close button in the top-right of the conversation header!
  const BackToCanvasHeaderButton: React.FC<{ sessionId?: string }> = (props) => {
    const [, bump] = React.useState(0);
    React.useEffect(() => {
      const fn = () => bump((n) => n + 1);
      navListeners.add(fn);
      return () => {
        navListeners.delete(fn);
      };
    }, []);

    const isFromCanvas =
      openedFromCanvasSessionId !== null &&
      (!props?.sessionId || props.sessionId === openedFromCanvasSessionId);

    const locale = ctx.get?.<LocaleServiceLike>('locale') ?? ctx.locale;
    const isEn = (locale?.getSnapshot?.()?.active ?? '').toLowerCase().startsWith('en');
    const label = isEn ? 'Back to Canvas' : '返回画布';

    return React.createElement(
      'button',
      {
        type: 'button',
        'data-cf-back-to-canvas': 'true',
        title: isEn ? 'Close conversation view and return to Flow Canvas' : '关闭当前会话视图并返回对话画布',
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          openCanvasPanel();
        },
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          height: 26,
          padding: '0 9px',
          borderRadius: 7,
          border: isFromCanvas
            ? '1px solid var(--dsw-alias-brand-primary, #3b82f6)'
            : '1px solid var(--dsw-alias-border-l2, rgba(148,163,184,0.32))',
          background: isFromCanvas
            ? 'rgba(59, 130, 246, 0.12)'
            : 'var(--dsw-alias-bg-layer-1, transparent)',
          color: isFromCanvas
            ? 'var(--dsw-alias-brand-primary, #3b82f6)'
            : 'var(--dsw-alias-label-secondary, inherit)',
          fontSize: 12,
          fontWeight: 500,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          lineHeight: 1,
        },
      },
      React.createElement(FlowNavIcon, { size: 13 }),
      React.createElement('span', null, label),
      React.createElement(CloseIcon, { size: 12 }),
    );
  };

  ctx.effect(() => {
    return ctx.slots.inject('conversation.session.header.actions', () => {
      return ctx.slots.register(
        {
          name: 'conversation.session.header.actions',
          id: 'conversation-flow-back-to-canvas',
          order: 999,
        },
        BackToCanvasHeaderButton,
      );
    });
  }, 'conversation-flow: conversation header return button');
}
