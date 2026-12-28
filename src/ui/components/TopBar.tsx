import React from 'react';
import {
  BoxSelect,
  Check,
  Download,
  FilePlus2,
  FolderPlus,
  LayoutGrid,
  Maximize2,
  PanelLeft,
  PanelRight,
  Pencil,
  Plus,
  Redo2,
  RefreshCw,
  Trash2,
  Undo2,
  Upload,
  Workflow,
} from 'lucide-react';
import type { Canvas } from '../../shared/types.js';

interface TopBarProps {
  canvases: Canvas[];
  activeCanvas: Canvas;
  sidebarOpen: boolean;
  inspectorOpen: boolean;
  selectedNodeCount: number;
  canUndo: boolean;
  canRedo: boolean;
  saveStatus: 'saved' | 'saving' | 'error';
  onToggleSidebar: () => void;
  onToggleInspector: () => void;
  onSelectCanvas: (id: string) => void;
  onCreateCanvas: () => void;
  onRenameCanvas: () => void;
  onDeleteCanvas: () => void;
  onCreateCustomNode: () => void;
  onCreateFrame: () => void;
  onAutoLayout: () => void;
  onFitView: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onExportJson: () => void;
  onImportJson: () => void;
}

export const TopBar: React.FC<TopBarProps> = React.memo(
  ({
    canvases,
    activeCanvas,
    sidebarOpen,
    inspectorOpen,
    selectedNodeCount,
    canUndo,
    canRedo,
    saveStatus,
    onToggleSidebar,
    onToggleInspector,
    onSelectCanvas,
    onCreateCanvas,
    onRenameCanvas,
    onDeleteCanvas,
    onCreateCustomNode,
    onCreateFrame,
    onAutoLayout,
    onFitView,
    onUndo,
    onRedo,
    onExportJson,
    onImportJson,
  }) => {
    return (
      <header className="cf-topbar">
        <div className="cf-topbar-left">
          <button
            className={`cf-btn cf-btn-icon ${sidebarOpen ? 'cf-btn-active' : ''}`}
            onClick={onToggleSidebar}
            title={sidebarOpen ? '收起对话列表' : '展开对话列表'}
          >
            <PanelLeft size={16} />
          </button>

          <div className="cf-brand">
            <span className="cf-brand-dot">
              <Workflow size={13} />
            </span>
            <span>Conversation Flow</span>
          </div>

          <div className="cf-divider" />

          <select
            className="cf-canvas-select"
            value={activeCanvas.id}
            onChange={(e) => onSelectCanvas(e.target.value)}
            title="切换任务画布"
          >
            {canvases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.nodes.length})
              </option>
            ))}
          </select>

          <button className="cf-btn cf-btn-icon" onClick={onCreateCanvas} title="新建画布">
            <Plus size={15} />
          </button>
          <button className="cf-btn cf-btn-icon" onClick={onRenameCanvas} title="重命名当前画布">
            <Pencil size={13} />
          </button>
          {canvases.length > 1 && (
            <button
              className="cf-btn cf-btn-icon cf-btn-danger"
              onClick={onDeleteCanvas}
              title="删除当前画布"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>

        <div className="cf-topbar-center">
          <button
            className="cf-btn cf-btn-outline"
            onClick={onCreateCustomNode}
            title="添加自定义普通卡片用于思路分析、结论梳理或流程图节点 (快捷键 N)"
          >
            <FilePlus2 size={14} />
            <span>普通卡片</span>
          </button>

          <button
            className="cf-btn cf-btn-outline"
            onClick={onCreateFrame}
            title={
              selectedNodeCount > 0
                ? '将当前选中的卡片套入一个并行外框 (快捷键 G)'
                : '在画布上创建一个新的并行外框分组'
            }
          >
            {selectedNodeCount > 0 ? <BoxSelect size={14} /> : <FolderPlus size={14} />}
            <span>{selectedNodeCount > 0 ? `套上外框 (${selectedNodeCount})` : '新建外框'}</span>
          </button>

          <button
            className="cf-btn cf-btn-outline"
            onClick={onAutoLayout}
            title="按连线关系与外框分组自动从左到右排版"
          >
            <LayoutGrid size={14} />
            <span>自动排版</span>
          </button>

          <button className="cf-btn cf-btn-icon" onClick={onFitView} title="适应画布视图 (快捷键 F)">
            <Maximize2 size={14} />
          </button>

          <div className="cf-divider" />

          <button
            className="cf-btn cf-btn-icon"
            onClick={onUndo}
            disabled={!canUndo}
            title="撤销 (Cmd/Ctrl+Z)"
          >
            <Undo2 size={14} />
          </button>
          <button
            className="cf-btn cf-btn-icon"
            onClick={onRedo}
            disabled={!canRedo}
            title="重做 (Cmd/Ctrl+Shift+Z)"
          >
            <Redo2 size={14} />
          </button>
        </div>

        <div className="cf-topbar-right">
          <span className="cf-save-pill" title="画布数据自动持久化保存在本地插件数据目录">
            {saveStatus === 'saving' && (
              <>
                <RefreshCw size={12} />
                保存中
              </>
            )}
            {saveStatus === 'saved' && (
              <>
                <Check size={12} />
                已保存
              </>
            )}
            {saveStatus === 'error' && <span style={{ color: 'var(--cf-danger)' }}>保存失败</span>}
          </span>

          <button className="cf-btn cf-btn-icon" onClick={onExportJson} title="导出画布 JSON">
            <Download size={14} />
          </button>
          <button className="cf-btn cf-btn-icon" onClick={onImportJson} title="导入画布 JSON">
            <Upload size={14} />
          </button>

          <button
            className={`cf-btn cf-btn-icon ${inspectorOpen ? 'cf-btn-active' : ''}`}
            onClick={onToggleInspector}
            title={inspectorOpen ? '收起右侧属性面板' : '展开右侧属性面板'}
          >
            <PanelRight size={16} />
          </button>
        </div>
      </header>
    );
  },
);
