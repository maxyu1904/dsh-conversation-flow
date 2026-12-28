import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronRight,
  Columns,
  Copy,
  ExternalLink,
  FileText,
  Rows,
  StickyNote,
  Trash2,
  Ungroup,
  X,
} from 'lucide-react';
import {
  getNodeDisplayInfo,
  getSessionTitleInfo,
  isCustomNode,
  type AccentColor,
  type Canvas,
  type CanvasEdge,
  type CanvasFrame,
  type CanvasNode,
  type ConversationNote,
  type DshSession,
  type NodeStatus,
} from '../../shared/types.js';
import { ACCENT_COLORS, ACCENT_COLOR_LIST, NODE_STATUS_LIST } from '../colors.js';

export type SelectionState =
  | { type: 'none' }
  | { type: 'nodes'; ids: string[] }
  | { type: 'frame'; id: string }
  | { type: 'edge'; id: string }
  | { type: 'noteOnly'; sessionId: string };

interface InspectorProps {
  canvas: Canvas;
  selection: SelectionState;
  sessionsById: Map<string, DshSession>;
  notes: Record<string, ConversationNote>;
  onClose: () => void;
  onUpdateNote: (
    sessionId: string,
    patch: {
      customTitle?: string;
      note?: string;
      detail?: string;
      status?: NodeStatus;
      color?: AccentColor;
    },
  ) => void;
  onRenameSessionTitle: (sessionId: string, newTitle: string) => void;
  onUpdateCustomNode: (
    nodeId: string,
    patch: Partial<Pick<CanvasNode, 'title' | 'content' | 'color' | 'status'>>,
  ) => void;
  onOpenSession: (sessionId: string) => void;
  onRemoveNodes: (nodeIds: string[]) => void;
  onDetachNodeFromFrame: (nodeId: string) => void;
  onUpdateFrame: (frameId: string, patch: Partial<CanvasFrame>) => void;
  onArrangeFrame: (frameId: string, direction: 'vertical' | 'horizontal') => void;
  onUngroupFrame: (frameId: string) => void;
  onDeleteFrameWithNodes: (frameId: string) => void;
  onSelectNode: (nodeId: string) => void;
  onUpdateEdge: (edgeId: string, patch: Partial<CanvasEdge>) => void;
  onReverseEdge: (edgeId: string) => void;
  onDeleteEdge: (edgeId: string) => void;
  onWrapSelectedNodes: () => void;
  onCopyText: (text: string, label: string) => void;
}

export const Inspector: React.FC<InspectorProps> = React.memo(
  ({
    canvas,
    selection,
    sessionsById,
    notes,
    onClose,
    onUpdateNote,
    onRenameSessionTitle,
    onUpdateCustomNode,
    onOpenSession,
    onRemoveNodes,
    onDetachNodeFromFrame,
    onUpdateFrame,
    onArrangeFrame,
    onUngroupFrame,
    onDeleteFrameWithNodes,
    onSelectNode,
    onUpdateEdge,
    onReverseEdge,
    onDeleteEdge,
    onWrapSelectedNodes,
    onCopyText,
  }) => {
    // Local draft for DSH session title rename so we only fire rename API on blur / Enter
    const selectedSingleNode: CanvasNode | undefined =
      selection.type === 'nodes' && selection.ids.length === 1
        ? canvas.nodes.find((n) => n.id === selection.ids[0])
        : undefined;

    const activeSessionId =
      selection.type === 'noteOnly'
        ? selection.sessionId
        : selectedSingleNode && !isCustomNode(selectedSingleNode)
          ? selectedSingleNode.sessionId ?? ''
          : '';

    const activeSessionInfo = activeSessionId
      ? getSessionTitleInfo(
          activeSessionId,
          notes[activeSessionId],
          sessionsById.get(activeSessionId),
        )
      : null;

    const [titleDraft, setTitleDraft] = useState(activeSessionInfo?.title ?? '');

    useEffect(() => {
      setTitleDraft(activeSessionInfo?.title ?? '');
    }, [activeSessionId, activeSessionInfo?.title]);

    // 1. Custom Freeform Card Inspector
    if (selectedSingleNode && isCustomNode(selectedSingleNode)) {
      const activeColor: AccentColor = selectedSingleNode.color ?? 'amber';
      const activeStatus: NodeStatus = selectedSingleNode.status ?? 'none';
      const parentFrame = selectedSingleNode.frameId
        ? canvas.frames.find((f) => f.id === selectedSingleNode.frameId)
        : undefined;

      return (
        <aside className="cf-inspector">
          <div className="cf-inspector-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <FileText size={14} />
              普通卡片属性
            </span>
            <button className="cf-mini-btn" onClick={onClose}>
              <X size={14} />
            </button>
          </div>

          <div className="cf-inspector-body">
            <div className="cf-field">
              <div className="cf-field-label">卡片标题</div>
              <input
                className="cf-input"
                placeholder="例如：架构决策 / 核心思路 / 待验证假设"
                value={selectedSingleNode.title ?? ''}
                onChange={(e) =>
                  onUpdateCustomNode(selectedSingleNode.id, { title: e.target.value })
                }
              />
            </div>

            <div className="cf-field">
              <div className="cf-field-label">卡片内容 / 思路分析</div>
              <textarea
                className="cf-textarea"
                style={{ minHeight: 120 }}
                placeholder="自由记录分析要点、结论、分支条件或待办..."
                value={selectedSingleNode.content ?? ''}
                onChange={(e) =>
                  onUpdateCustomNode(selectedSingleNode.id, { content: e.target.value })
                }
              />
              <div className="cf-field-hint">
                普通卡片独立于 DSH 会话，可自由拖拽调整大小、编入并行外框，并与任意会话卡片连线串联。
              </div>
            </div>

            <div className="cf-field">
              <div className="cf-field-label">任务状态</div>
              <div className="cf-filter-row">
                {NODE_STATUS_LIST.map((st) => (
                  <button
                    key={st.value}
                    className={`cf-chip ${activeStatus === st.value ? 'cf-chip-active' : ''}`}
                    style={
                      activeStatus === st.value
                        ? { background: st.bg, color: st.color, borderColor: st.color }
                        : undefined
                    }
                    onClick={() =>
                      onUpdateCustomNode(selectedSingleNode.id, { status: st.value })
                    }
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="cf-field">
              <div className="cf-field-label">卡片颜色</div>
              <div className="cf-swatches">
                {ACCENT_COLOR_LIST.map((c) => (
                  <button
                    key={c}
                    className={`cf-swatch ${activeColor === c ? 'cf-swatch-active' : ''}`}
                    style={{ background: ACCENT_COLORS[c].accent }}
                    title={ACCENT_COLORS[c].label}
                    onClick={() => onUpdateCustomNode(selectedSingleNode.id, { color: c })}
                  />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
              {parentFrame && (
                <button
                  className="cf-btn cf-btn-outline"
                  style={{ justifyContent: 'center' }}
                  onClick={() => onDetachNodeFromFrame(selectedSingleNode.id)}
                >
                  <Ungroup size={13} />
                  <span>移出外框「{parentFrame.title}」</span>
                </button>
              )}
              <button
                className="cf-btn cf-btn-outline cf-btn-danger"
                style={{ justifyContent: 'center' }}
                onClick={() => onRemoveNodes([selectedSingleNode.id])}
              >
                <Trash2 size={13} />
                <span>删除此普通卡片</span>
              </button>
            </div>
          </div>
        </aside>
      );
    }

    // 2. DSH Session Card Inspector (or Sidebar noteOnly)
    if (activeSessionId && activeSessionInfo) {
      const session = sessionsById.get(activeSessionId);
      const note = notes[activeSessionId];
      const activeColor: AccentColor = note?.color ?? 'blue';
      const activeStatus: NodeStatus = note?.status ?? 'none';
      const parentFrame = selectedSingleNode?.frameId
        ? canvas.frames.find((f) => f.id === selectedSingleNode.frameId)
        : undefined;

      const commitTitle = () => {
        const trimmed = titleDraft.trim();
        if (trimmed && trimmed !== activeSessionInfo.title) {
          onRenameSessionTitle(activeSessionId, trimmed);
        } else if (!trimmed) {
          setTitleDraft(activeSessionInfo.title);
        }
      };

      return (
        <aside className="cf-inspector">
          <div className="cf-inspector-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <StickyNote size={14} />
              对话卡片属性
            </span>
            <button className="cf-mini-btn" onClick={onClose}>
              <X size={14} />
            </button>
          </div>

          <div className="cf-inspector-body">
            <button
              className="cf-btn cf-btn-primary"
              style={{ justifyContent: 'center' }}
              onClick={() => onOpenSession(activeSessionId)}
            >
              <ExternalLink size={13} />
              <span>跳转到此 DSH 对话</span>
            </button>

            <div className="cf-field">
              <div className="cf-field-label">
                <span>对话名称（标题）</span>
                {activeSessionInfo.isCustomTitle && (
                  <button
                    style={{ fontSize: 11, color: 'var(--cf-accent)' }}
                    onClick={() => onUpdateNote(activeSessionId, { customTitle: '' })}
                    title="恢复显示 DSH 实时标题"
                  >
                    恢复原标题
                  </button>
                )}
              </div>
              <input
                className="cf-input"
                placeholder="输入新的对话名称，回车保存"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={commitTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                  if (e.key === 'Escape') setTitleDraft(activeSessionInfo.title);
                }}
              />
              <div className="cf-field-hint">
                修改后将同步重命名该 DSH 对话（双击画布卡片标题也可直接修改）。
              </div>
            </div>

            <div className="cf-field">
              <div className="cf-field-label">
                <span>备注（显示在标题下方）</span>
                {note?.note?.trim() && (
                  <button
                    style={{ fontSize: 11, color: 'var(--cf-accent)' }}
                    onClick={() => onUpdateNote(activeSessionId, { note: '' })}
                  >
                    清空备注
                  </button>
                )}
              </div>
              <textarea
                className="cf-textarea"
                placeholder="例如：第一阶段了解项目结构 / 排查登录超时根因..."
                value={note?.note ?? ''}
                onChange={(e) => onUpdateNote(activeSessionId, { note: e.target.value })}
              />
            </div>

            <div className="cf-field">
              <div className="cf-field-label">任务状态</div>
              <div className="cf-filter-row">
                {NODE_STATUS_LIST.map((st) => (
                  <button
                    key={st.value}
                    className={`cf-chip ${activeStatus === st.value ? 'cf-chip-active' : ''}`}
                    style={
                      activeStatus === st.value
                        ? { background: st.bg, color: st.color, borderColor: st.color }
                        : undefined
                    }
                    onClick={() => onUpdateNote(activeSessionId, { status: st.value })}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="cf-field">
              <div className="cf-field-label">卡片颜色</div>
              <div className="cf-swatches">
                {ACCENT_COLOR_LIST.map((c) => (
                  <button
                    key={c}
                    className={`cf-swatch ${activeColor === c ? 'cf-swatch-active' : ''}`}
                    style={{ background: ACCENT_COLORS[c].accent }}
                    title={ACCENT_COLORS[c].label}
                    onClick={() => onUpdateNote(activeSessionId, { color: c })}
                  />
                ))}
              </div>
            </div>

            <div className="cf-field">
              <div className="cf-field-label">原始 DSH 会话信息</div>
              <div className="cf-info-box">
                <div className="cf-info-row">
                  <span className="cf-info-key">DSH 标题</span>
                  <span className="cf-info-val">{activeSessionInfo.originalTitle}</span>
                </div>
                {session?.workspaceTitle && (
                  <div className="cf-info-row">
                    <span className="cf-info-key">工作区</span>
                    <span className="cf-info-val">{session.workspaceTitle}</span>
                  </div>
                )}
                {session?.cwd && (
                  <div className="cf-info-row">
                    <span className="cf-info-key">目录</span>
                    <span className="cf-info-val" style={{ color: 'var(--cf-text-secondary)' }}>
                      {session.cwd}
                    </span>
                  </div>
                )}
                <div className="cf-info-row">
                  <span className="cf-info-key">运行状态</span>
                  <span className="cf-info-val">{session?.running ? '运行中' : '空闲'}</span>
                </div>
                <div className="cf-info-row">
                  <span className="cf-info-key">会话 ID</span>
                  <span
                    className="cf-info-val"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <code>{activeSessionId.slice(0, 10)}…</code>
                    <button
                      className="cf-mini-btn"
                      style={{ width: 20, height: 20 }}
                      onClick={() => onCopyText(activeSessionId, '已复制会话 ID')}
                      title="复制完整会话 ID"
                    >
                      <Copy size={11} />
                    </button>
                  </span>
                </div>
              </div>
            </div>

            {selectedSingleNode && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                {parentFrame && (
                  <button
                    className="cf-btn cf-btn-outline"
                    style={{ justifyContent: 'center' }}
                    onClick={() => onDetachNodeFromFrame(selectedSingleNode.id)}
                  >
                    <Ungroup size={13} />
                    <span>移出外框「{parentFrame.title}」</span>
                  </button>
                )}
                <button
                  className="cf-btn cf-btn-outline cf-btn-danger"
                  style={{ justifyContent: 'center' }}
                  onClick={() => onRemoveNodes([selectedSingleNode.id])}
                  title="仅从当前画布移除，不会删除 DSH 中的真实会话"
                >
                  <Trash2 size={13} />
                  <span>从画布移除卡片</span>
                </button>
              </div>
            )}
          </div>
        </aside>
      );
    }

    // 3. Multi-node selection
    if (selection.type === 'nodes' && selection.ids.length > 1) {
      return (
        <aside className="cf-inspector">
          <div className="cf-inspector-header">
            <span>已选中 {selection.ids.length} 个卡片</span>
            <button className="cf-mini-btn" onClick={onClose}>
              <X size={14} />
            </button>
          </div>
          <div className="cf-inspector-body">
            <div className="cf-field-hint">
              将这些并列的卡片套入同一个<strong>并行外框分组</strong>后，就可以把它们作为一个整体，对外串联上下游节点。
            </div>
            <button
              className="cf-btn cf-btn-primary"
              style={{ justifyContent: 'center' }}
              onClick={onWrapSelectedNodes}
            >
              套上并行外框 (G)
            </button>
            <button
              className="cf-btn cf-btn-outline cf-btn-danger"
              style={{ justifyContent: 'center' }}
              onClick={() => onRemoveNodes(selection.ids)}
            >
              <Trash2 size={13} />
              <span>从画布移除所选卡片</span>
            </button>
          </div>
        </aside>
      );
    }

    // 4. Frame Inspector
    if (selection.type === 'frame') {
      const frame = canvas.frames.find((f) => f.id === selection.id);
      if (!frame) return null;
      const members = canvas.nodes.filter((n) => n.frameId === frame.id);

      return (
        <aside className="cf-inspector">
          <div className="cf-inspector-header">
            <span>并行外框分组</span>
            <button className="cf-mini-btn" onClick={onClose}>
              <X size={14} />
            </button>
          </div>

          <div className="cf-inspector-body">
            <div className="cf-field">
              <div className="cf-field-label">外框标题（阶段名称）</div>
              <input
                className="cf-input"
                placeholder="例如：阶段 2：并行排查问题"
                value={frame.title}
                onChange={(e) => onUpdateFrame(frame.id, { title: e.target.value })}
              />
            </div>

            <div className="cf-field">
              <div className="cf-field-label">阶段备注</div>
              <textarea
                className="cf-textarea"
                placeholder="描述这组并行卡片共同解决的目标..."
                value={frame.note ?? ''}
                onChange={(e) => onUpdateFrame(frame.id, { note: e.target.value })}
              />
            </div>

            <div className="cf-field">
              <div className="cf-field-label">外框颜色</div>
              <div className="cf-swatches">
                {ACCENT_COLOR_LIST.map((c) => (
                  <button
                    key={c}
                    className={`cf-swatch ${frame.color === c ? 'cf-swatch-active' : ''}`}
                    style={{ background: ACCENT_COLORS[c].accent }}
                    title={ACCENT_COLORS[c].label}
                    onClick={() => onUpdateFrame(frame.id, { color: c })}
                  />
                ))}
              </div>
            </div>

            <div className="cf-field">
              <div className="cf-field-label">外框内布局</div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className="cf-btn cf-btn-outline"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => onArrangeFrame(frame.id, 'vertical')}
                >
                  <Rows size={13} />
                  <span>纵向排列</span>
                </button>
                <button
                  className="cf-btn cf-btn-outline"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => onArrangeFrame(frame.id, 'horizontal')}
                >
                  <Columns size={13} />
                  <span>横向排列</span>
                </button>
              </div>
              <button
                className="cf-btn cf-btn-outline"
                style={{ justifyContent: 'center' }}
                onClick={() => onUpdateFrame(frame.id, { collapsed: !frame.collapsed })}
              >
                {frame.collapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                <span>{frame.collapsed ? '展开外框内卡片' : '折叠为紧凑阶段块'}</span>
              </button>
            </div>

            <div className="cf-field">
              <div className="cf-field-label">包含的并行卡片 ({members.length})</div>
              {members.length === 0 ? (
                <div className="cf-field-hint">
                  拖拽任意卡片到此框内即可加入分组，并可从外框四边的连接点拉线串联上下游。
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {members.map((m) => {
                    const info = getNodeDisplayInfo(m, notes, sessionsById);
                    return (
                      <div
                        key={m.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 6,
                          padding: '6px 8px',
                          borderRadius: 7,
                          background: 'var(--cf-bg-tertiary)',
                          cursor: 'pointer',
                        }}
                        onClick={() => onSelectNode(m.id)}
                      >
                        <span
                          style={{
                            fontSize: 12,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {info.title}
                        </span>
                        <button
                          className="cf-mini-btn"
                          style={{ width: 20, height: 20 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDetachNodeFromFrame(m.id);
                          }}
                          title="移出外框"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
              <button
                className="cf-btn cf-btn-outline"
                style={{ justifyContent: 'center' }}
                onClick={() => onUngroupFrame(frame.id)}
              >
                <Ungroup size={13} />
                <span>解散外框（保留卡片）</span>
              </button>
              <button
                className="cf-btn cf-btn-outline cf-btn-danger"
                style={{ justifyContent: 'center' }}
                onClick={() => onDeleteFrameWithNodes(frame.id)}
              >
                <Trash2 size={13} />
                <span>删除外框及框内卡片</span>
              </button>
            </div>
          </div>
        </aside>
      );
    }

    // 5. Edge Inspector
    if (selection.type === 'edge') {
      const edge = canvas.edges.find((e) => e.id === selection.id);
      if (!edge) return null;

      return (
        <aside className="cf-inspector">
          <div className="cf-inspector-header">
            <span>流程连线属性</span>
            <button className="cf-mini-btn" onClick={onClose}>
              <X size={14} />
            </button>
          </div>

          <div className="cf-inspector-body">
            <div className="cf-field">
              <div className="cf-field-label">连线标签（可选）</div>
              <input
                className="cf-input"
                placeholder="例如：拆分并行 / 汇总结果 / 下一步"
                value={edge.label ?? ''}
                onChange={(e) => onUpdateEdge(edge.id, { label: e.target.value })}
              />
            </div>

            <div className="cf-field">
              <div className="cf-field-label">线条样式</div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className={`cf-chip ${edge.style !== 'dashed' ? 'cf-chip-active' : ''}`}
                  onClick={() => onUpdateEdge(edge.id, { style: 'solid' })}
                >
                  实线（主流程）
                </button>
                <button
                  className={`cf-chip ${edge.style === 'dashed' ? 'cf-chip-active' : ''}`}
                  onClick={() => onUpdateEdge(edge.id, { style: 'dashed' })}
                >
                  虚线（参考/依赖）
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
              <button
                className="cf-btn cf-btn-outline"
                style={{ justifyContent: 'center' }}
                onClick={() => onReverseEdge(edge.id)}
              >
                <ArrowLeftRight size={13} />
                <span>反转箭头方向</span>
              </button>
              <button
                className="cf-btn cf-btn-outline cf-btn-danger"
                style={{ justifyContent: 'center' }}
                onClick={() => onDeleteEdge(edge.id)}
              >
                <Trash2 size={13} />
                <span>删除连线</span>
              </button>
            </div>
          </div>
        </aside>
      );
    }

    // 6. Empty Inspector
    return (
      <aside className="cf-inspector">
        <div className="cf-inspector-header">
          <span>属性与操作指南</span>
          <button className="cf-mini-btn" onClick={onClose}>
            <X size={14} />
          </button>
        </div>
        <div className="cf-inspector-body">
          <div className="cf-info-box">
            <div style={{ fontWeight: 600, marginBottom: 4 }}>快捷操作</div>
            <div className="cf-field-hint">
              • <strong>滚轮</strong>直接缩放画布，<strong>左键拖拽空白处</strong>平移画布
            </div>
            <div className="cf-field-hint">
              • 按住 <strong>Shift + 拖拽</strong>（或左下角「框选 V」）框选多个卡片
            </div>
            <div className="cf-field-hint">
              • 按 <strong>N</strong> 或点「普通卡片」添加自定义思路卡片，可自由写内容和拉线
            </div>
            <div className="cf-field-hint">
              • <strong>双击卡片标题</strong>修改对话/卡片名称；点击标题下方区域填写<strong>备注</strong>
            </div>
            <div className="cf-field-hint">
              • 框选多个并行卡片后按 <strong>G</strong> 套入外框，从外框边缘圆点拉线串联
            </div>
            <div className="cf-field-hint">
              • 跳转到 DSH 对话后，点对话右上角<strong>「返回画布 ×」</strong>即可一键回到画布
            </div>
          </div>
        </div>
      </aside>
    );
  },
);
