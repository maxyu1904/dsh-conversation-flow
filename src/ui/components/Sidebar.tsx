import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  DownloadCloud,
  ExternalLink,
  LocateFixed,
  MessageSquarePlus,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  StickyNote,
} from 'lucide-react';
import {
  getSessionTitleInfo,
  type ConversationNote,
  type DshSession,
  type DshWorkspace,
} from '../../shared/types.js';

interface SidebarProps {
  sessions: DshSession[];
  workspaces: DshWorkspace[];
  selectedWorkspaceId: string;
  onSelectWorkspaceId: (workspaceId: string) => void;
  notes: Record<string, ConversationNote>;
  placedSessionIds: Set<string>;
  includeSubagents: boolean;
  isRefreshing: boolean;
  onToggleIncludeSubagents: () => void;
  onRefresh: () => void;
  onAddToCanvas: (sessionId: string) => void;
  onBatchAddToCanvas: (sessionIds: string[]) => void;
  onFocusOnCanvas: (sessionId: string) => void;
  onQuickEditNote: (sessionId: string) => void;
  onOpenSession: (sessionId: string) => void;
  onOpenCreateModal: () => void;
}

type FilterMode = 'unplaced' | 'all' | 'annotated' | 'running';

const UNGROUPED_KEY = '__ungrouped__';

function formatRelativeTime(iso?: string): string {
  if (!iso) return '';
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.floor((Date.now() - ts) / 1000);
  if (diffSec < 60) return '刚刚';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} 分钟前`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} 小时前`;
  if (diffSec < 86400 * 7) return `${Math.floor(diffSec / 86400)} 天前`;
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export const Sidebar: React.FC<SidebarProps> = React.memo(
  ({
    sessions,
    workspaces,
    selectedWorkspaceId,
    onSelectWorkspaceId,
    notes,
    placedSessionIds,
    includeSubagents,
    isRefreshing,
    onToggleIncludeSubagents,
    onRefresh,
    onAddToCanvas,
    onBatchAddToCanvas,
    onFocusOnCanvas,
    onQuickEditNote,
    onOpenSession,
    onOpenCreateModal,
  }) => {
    const [query, setQuery] = useState('');
    // Default filter is 'unplaced' (未入画布) — what users care about organizing next!
    const [filterMode, setFilterMode] = useState<FilterMode>('unplaced');

    // Only real DSH workspaces from workspace.json (never fake folders from orphaned cwd paths)
    const { workspaceOptions, ungroupedCount } = useMemo(() => {
      const counts = new Map<string, number>();
      let ungrouped = 0;
      for (const s of sessions) {
        if (s.workspaceId) {
          counts.set(s.workspaceId, (counts.get(s.workspaceId) ?? 0) + 1);
        } else {
          ungrouped++;
        }
      }
      const options = workspaces.map((ws) => ({
        id: ws.id,
        label: ws.title,
        count: counts.get(ws.id) ?? 0,
      }));
      return { workspaceOptions: options, ungroupedCount: ungrouped };
    }, [sessions, workspaces]);

    // Resolve effective workspace selection (keep saved workspace even if temporarily empty;
    // only fall back to 'all' if the saved workspace ID no longer exists in workspace.json)
    const effectiveWorkspaceId = useMemo(() => {
      if (selectedWorkspaceId === 'all') return 'all';
      if (selectedWorkspaceId === UNGROUPED_KEY) return UNGROUPED_KEY;
      if (workspaces.length === 0) return selectedWorkspaceId;
      if (workspaces.some((w) => w.id === selectedWorkspaceId)) return selectedWorkspaceId;
      return 'all';
    }, [selectedWorkspaceId, workspaces]);

    const showWorkspaceSelect = workspaceOptions.length > 0;

    // Sessions within currently selected workspace
    const workspaceScoped = useMemo(() => {
      return sessions.filter((session) => {
        if (effectiveWorkspaceId === UNGROUPED_KEY) {
          return !session.workspaceId;
        }
        if (effectiveWorkspaceId !== 'all') {
          return session.workspaceId === effectiveWorkspaceId;
        }
        return true;
      });
    }, [sessions, effectiveWorkspaceId]);

    const unplacedInWorkspaceCount = useMemo(
      () => workspaceScoped.filter((s) => !placedSessionIds.has(s.id)).length,
      [workspaceScoped, placedSessionIds],
    );

    const filtered = useMemo(() => {
      const q = query.trim().toLowerCase();
      return workspaceScoped.filter((session) => {
        const isPlaced = placedSessionIds.has(session.id);
        const note = notes[session.id];
        const hasNote = Boolean(note?.note?.trim());

        if (filterMode === 'unplaced' && isPlaced) return false;
        if (filterMode === 'annotated' && !hasNote) return false;
        if (filterMode === 'running' && !session.running) return false;

        if (q) {
          const hay = [
            note?.customTitle ?? '',
            note?.note ?? '',
            note?.detail ?? '',
            session.displayTitle,
            session.title,
            session.workspaceTitle ?? '',
            session.id,
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }, [workspaceScoped, notes, placedSessionIds, query, filterMode]);

    const unplacedVisibleIds = useMemo(
      () => filtered.filter((s) => !placedSessionIds.has(s.id)).map((s) => s.id),
      [filtered, placedSessionIds],
    );

    return (
      <aside className="cf-sidebar">
        <div className="cf-sidebar-header">
          <div className="cf-sidebar-title-row">
            <div className="cf-sidebar-title">
              <span>DSH 活跃对话</span>
              <span className="cf-badge">{filtered.length}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <button
                className="cf-mini-btn"
                onClick={onOpenCreateModal}
                title="新建 DSH 对话并添加到画布"
              >
                <MessageSquarePlus size={14} />
              </button>
              <button
                className="cf-mini-btn"
                onClick={onRefresh}
                disabled={isRefreshing}
                title="刷新 DSH 对话列表"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          {showWorkspaceSelect && (
            <select
              className="cf-input"
              style={{ height: 28, fontSize: 12 }}
              value={effectiveWorkspaceId}
              onChange={(e) => onSelectWorkspaceId(e.target.value)}
              title="选择工作区（会自动长期记忆）"
            >
              <option value="all">全部工作区 ({sessions.length})</option>
              {workspaceOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  工作区：{opt.label} ({opt.count})
                </option>
              ))}
              {ungroupedCount > 0 && (
                <option value={UNGROUPED_KEY}>未分组对话 ({ungroupedCount})</option>
              )}
            </select>
          )}

          <div className="cf-search-box">
            <Search size={13} />
            <input
              className="cf-input cf-search-input"
              placeholder="搜索对话标题或备注..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="cf-filter-row">
            <button
              className={`cf-chip ${filterMode === 'unplaced' ? 'cf-chip-active' : ''}`}
              onClick={() => setFilterMode('unplaced')}
            >
              未入画布 ({unplacedInWorkspaceCount})
            </button>
            <button
              className={`cf-chip ${filterMode === 'all' ? 'cf-chip-active' : ''}`}
              onClick={() => setFilterMode('all')}
            >
              全部
            </button>
            <button
              className={`cf-chip ${filterMode === 'annotated' ? 'cf-chip-active' : ''}`}
              onClick={() => setFilterMode('annotated')}
            >
              有备注
            </button>
            <button
              className={`cf-chip ${filterMode === 'running' ? 'cf-chip-active' : ''}`}
              onClick={() => setFilterMode('running')}
            >
              运行中
            </button>
            <button
              className={`cf-chip ${includeSubagents ? 'cf-chip-active' : ''}`}
              onClick={onToggleIncludeSubagents}
              title="是否显示子代理 / 侧边会话"
            >
              含子会话
            </button>
          </div>
        </div>

        <div className="cf-conv-list">
          {filtered.length === 0 ? (
            <div
              style={{
                padding: '28px 12px',
                textAlign: 'center',
                color: 'var(--cf-text-tertiary)',
                fontSize: 12,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span>
                {filterMode === 'unplaced'
                  ? '当前工作区对话已全部放入画布'
                  : '没有符合条件的 DSH 对话'}
              </span>
              {filterMode === 'unplaced' && workspaceScoped.length > 0 && (
                <button
                  className="cf-chip cf-chip-active"
                  onClick={() => setFilterMode('all')}
                >
                  查看全部 ({workspaceScoped.length})
                </button>
              )}
            </div>
          ) : (
            filtered.map((session) => {
              const note = notes[session.id];
              const info = getSessionTitleInfo(session.id, note, session);
              const isPlaced = placedSessionIds.has(session.id);

              return (
                <div
                  key={session.id}
                  className={`cf-conv-item ${isPlaced ? 'cf-conv-item-placed' : ''}`}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/x-cf-session-id', session.id);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() => {
                    if (isPlaced) onFocusOnCanvas(session.id);
                  }}
                  title={
                    info.remark
                      ? `${info.title}\n备注：${info.remark}\n拖拽到画布即可添加`
                      : `${info.title}\n拖拽到画布即可添加`
                  }
                >
                  <div className="cf-conv-item-top">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        minWidth: 0,
                        flex: 1,
                      }}
                    >
                      <span
                        className={`cf-run-dot ${
                          session.running ? 'cf-run-dot-running' : 'cf-run-dot-idle'
                        }`}
                      />
                      <span className="cf-conv-title">{info.title}</span>
                    </div>

                    <div className="cf-conv-actions" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="cf-mini-btn"
                        onClick={() => onQuickEditNote(session.id)}
                        title="编辑标题与备注"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        className="cf-mini-btn"
                        onClick={() => onOpenSession(session.id)}
                        title="跳转到此 DSH 对话"
                      >
                        <ExternalLink size={12} />
                      </button>
                      {isPlaced ? (
                        <button
                          className="cf-mini-btn"
                          style={{ color: 'var(--cf-accent)' }}
                          onClick={() => onFocusOnCanvas(session.id)}
                          title="定位到画布上的卡片"
                        >
                          <LocateFixed size={13} />
                        </button>
                      ) : (
                        <button
                          className="cf-mini-btn"
                          onClick={() => onAddToCanvas(session.id)}
                          title="添加到当前画布"
                        >
                          <Plus size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  {info.remark ? (
                    <div
                      className="cf-conv-sub"
                      style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                      <span className="cf-note-tag">
                        <StickyNote size={9} />
                        备注
                      </span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {info.remark}
                      </span>
                    </div>
                  ) : (
                    session.workspaceTitle && (
                      <div className="cf-conv-sub">{session.workspaceTitle}</div>
                    )
                  )}

                  <div className="cf-conv-meta">
                    <span>{formatRelativeTime(session.updatedAt)}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {isPlaced && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 3,
                            color: 'var(--cf-accent)',
                            fontWeight: 500,
                          }}
                        >
                          <CheckCircle2 size={11} />
                          已在画布
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="cf-sidebar-footer">
          <button
            className="cf-btn cf-btn-outline"
            disabled={unplacedVisibleIds.length === 0}
            onClick={() => onBatchAddToCanvas(unplacedVisibleIds)}
            title="将当前列表中尚未在画布上的对话批量添加到画布"
          >
            <DownloadCloud size={13} />
            <span>导入未入画布 ({unplacedVisibleIds.length})</span>
          </button>
        </div>
      </aside>
    );
  },
);
