import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BoxSelect,
  ChevronDown,
  ChevronRight,
  Columns,
  DownloadCloud,
  ExternalLink,
  FilePlus2,
  FileText,
  FolderPlus,
  Hand,
  Layers,
  LayoutGrid,
  Maximize2,
  Minus,
  MousePointer2,
  Pencil,
  Plus,
  Rows,
  StickyNote,
  Trash2,
  Ungroup,
} from 'lucide-react';
import {
  getNodeDisplayInfo,
  isCustomNode,
  type Canvas,
  type CanvasEdge,
  type CanvasFrame,
  type CanvasNode,
  type CanvasViewport,
  type ConversationNote,
  type DshSession,
  type EndpointType,
  type PortSide,
} from '../../shared/types.js';
import { ACCENT_COLORS, getStatusMeta } from '../colors.js';
import {
  buildEndpointIndex,
  DEFAULT_NODE_HEIGHT,
  DEFAULT_NODE_WIDTH,
  expandFrameToContainNode,
  findContainingFrame,
  getBezierPath,
  getEffectiveFrameRect,
  getEndpointRect,
  getEndpointRectIndexed,
  getPortPosition,
  pickClosestPort,
  type Point,
} from '../geometry.js';
import type { SelectionState } from './Inspector.js';

type CanvasInteractionMode = 'pan' | 'select';

interface FlowCanvasProps {
  canvas: Canvas;
  viewportVersion: number;
  sessionsById: Map<string, DshSession>;
  notes: Record<string, ConversationNote>;
  selection: SelectionState;
  unplacedCount: number;
  onSelect: (sel: SelectionState) => void;
  onViewportCommit: (vp: CanvasViewport) => void;
  onCommitCanvas: (updater: (c: Canvas) => Canvas, pushHistory?: boolean) => void;
  onRenameSessionTitle: (sessionId: string, newTitle: string) => void;
  onUpdateNoteText: (sessionId: string, noteText: string) => void;
  onUpdateCustomNode: (
    nodeId: string,
    patch: Partial<Pick<CanvasNode, 'title' | 'content' | 'color' | 'status' | 'width' | 'height'>>,
  ) => void;
  onCreateCustomNodeAt: (worldX: number, worldY: number) => void;
  onOpenSession: (sessionId: string) => void;
  onWrapSelectedNodes: () => void;
  onWrapNodeIds: (nodeIds: string[]) => void;
  onCreateFrameAt: (worldX: number, worldY: number) => void;
  onRemoveNodes: (nodeIds: string[]) => void;
  onDetachNodeFromFrame: (nodeId: string) => void;
  onArrangeFrame: (frameId: string, direction: 'auto' | 'vertical' | 'horizontal') => void;
  onUngroupFrame: (frameId: string) => void;
  onDeleteFrameWithNodes: (frameId: string) => void;
  onUpdateEdge: (edgeId: string, patch: Partial<CanvasEdge>) => void;
  onReverseEdge: (edgeId: string) => void;
  onDeleteEdge: (edgeId: string) => void;
  onDropSession: (sessionId: string, worldX: number, worldY: number) => void;
  onImportAllUnplaced: () => void;
  onAutoLayout: () => void;
  onFitView: () => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

interface ConnectingState {
  sourceType: EndpointType;
  sourceId: string;
  sourcePort: PortSide;
  startPoint: Point;
  currentPoint: Point;
}

interface MarqueeState {
  startX: number;
  startY: number;
  curX: number;
  curY: number;
}

type ContextMenuState =
  | { x: number; y: number; worldX: number; worldY: number; target: 'canvas' }
  | { x: number; y: number; target: 'node'; nodeId: string }
  | { x: number; y: number; target: 'frame'; frameId: string }
  | { x: number; y: number; target: 'edge'; edgeId: string };

const PORTS: PortSide[] = ['top', 'right', 'bottom', 'left'];

/** Snap zoom & translation to crisp pixel/decimal values so Chromium re-rasterizes sharp fonts */
function crispViewport(vp: CanvasViewport): CanvasViewport {
  let zoom = Math.round(Math.max(0.2, Math.min(2.5, vp.zoom)) * 100) / 100;
  if (Math.abs(zoom - 1) <= 0.02) zoom = 1;
  return {
    x: Math.round(vp.x),
    y: Math.round(vp.y),
    zoom,
  };
}

export const FlowCanvas: React.FC<FlowCanvasProps> = ({
  canvas,
  viewportVersion,
  sessionsById,
  notes,
  selection,
  unplacedCount,
  onSelect,
  onViewportCommit,
  onCommitCanvas,
  onRenameSessionTitle,
  onUpdateNoteText,
  onUpdateCustomNode,
  onCreateCustomNodeAt,
  onOpenSession,
  onWrapSelectedNodes,
  onWrapNodeIds,
  onCreateFrameAt,
  onRemoveNodes,
  onDetachNodeFromFrame,
  onArrangeFrame,
  onUngroupFrame,
  onDeleteFrameWithNodes,
  onUpdateEdge,
  onReverseEdge,
  onDeleteEdge,
  onDropSession,
  onImportAllUnplaced,
  onAutoLayout,
  onFitView,
  containerRef,
}) => {
  const [mode, setMode] = useState<CanvasInteractionMode>('pan');
  const [spacePressed, setSpacePressed] = useState(false);
  const [shiftPressed, setShiftPressed] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [connecting, setConnecting] = useState<ConnectingState | null>(null);
  const [marquee, setMarquee] = useState<MarqueeState | null>(null);
  const [dropTargetFrameId, setDropTargetFrameId] = useState<string | null>(null);
  const [hoveredEndpoint, setHoveredEndpoint] = useState<{ type: EndpointType; id: string } | null>(
    null,
  );
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);

  const [liveViewport, setLiveViewport] = useState<CanvasViewport>(() =>
    crispViewport(canvas.viewport),
  );
  const viewportRef = useRef<CanvasViewport>(crispViewport(canvas.viewport));
  const commitTimerRef = useRef<number | null>(null);
  const rafViewportRef = useRef<number | null>(null);
  const pendingViewportRef = useRef<CanvasViewport | null>(null);

  useEffect(() => {
    const snapped = crispViewport(canvas.viewport);
    viewportRef.current = snapped;
    setLiveViewport(snapped);
  }, [canvas.id, viewportVersion]);

  const scheduleViewportCommit = useCallback(
    (vp: CanvasViewport, immediate = false) => {
      if (commitTimerRef.current) {
        window.clearTimeout(commitTimerRef.current);
        commitTimerRef.current = null;
      }
      if (immediate) {
        onViewportCommit(crispViewport(vp));
      } else {
        commitTimerRef.current = window.setTimeout(() => {
          commitTimerRef.current = null;
          onViewportCommit(crispViewport(viewportRef.current));
        }, 320);
      }
    },
    [onViewportCommit],
  );

  const updateLiveViewport = useCallback((vp: CanvasViewport) => {
    const snapped = crispViewport(vp);
    viewportRef.current = snapped;
    pendingViewportRef.current = snapped;
    if (rafViewportRef.current === null) {
      rafViewportRef.current = window.requestAnimationFrame(() => {
        rafViewportRef.current = null;
        if (pendingViewportRef.current) {
          setLiveViewport(pendingViewportRef.current);
        }
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafViewportRef.current !== null) window.cancelAnimationFrame(rafViewportRef.current);
      if (commitTimerRef.current !== null) window.clearTimeout(commitTimerRef.current);
    };
  }, []);

  const [draggingNodeOffsets, setDraggingNodeOffsets] = useState<Record<string, Point>>({});
  const [draggingFrameOffset, setDraggingFrameOffset] = useState<{
    frameId: string;
    dx: number;
    dy: number;
  } | null>(null);
  const [resizingFrame, setResizingFrame] = useState<{
    frameId: string;
    width: number;
    height: number;
  } | null>(null);
  const [resizingNode, setResizingNode] = useState<{
    nodeId: string;
    width: number;
    height: number;
  } | null>(null);

  // Separate inline editors: title vs remark/content!
  const [editingTitleNodeId, setEditingTitleNodeId] = useState<string | null>(null);
  const [editingTitleDraft, setEditingTitleDraft] = useState('');
  const [editingRemarkNodeId, setEditingRemarkNodeId] = useState<string | null>(null);
  const [editingRemarkDraft, setEditingRemarkDraft] = useState('');

  const [editingFrameId, setEditingFrameId] = useState<string | null>(null);
  const [editingFrameDraft, setEditingFrameDraft] = useState('');
  const [editingEdge, setEditingEdge] = useState<{
    id: string;
    x: number;
    y: number;
    draft: string;
  } | null>(null);

  const canvasRef = useRef(canvas);
  canvasRef.current = canvas;

  const screenToWorld = useCallback(
    (clientX: number, clientY: number): Point => {
      const rect = containerRef.current?.getBoundingClientRect();
      const vp = viewportRef.current;
      if (!rect) return { x: clientX, y: clientY };
      return {
        x: (clientX - rect.left - vp.x) / vp.zoom,
        y: (clientY - rect.top - vp.y) / vp.zoom,
      };
    },
    [containerRef],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift') setShiftPressed(true);
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Space') {
        setSpacePressed(true);
      } else if ((e.key === 'h' || e.key === 'H') && !e.metaKey && !e.ctrlKey) {
        setMode('pan');
      } else if ((e.key === 'v' || e.key === 'V') && !e.metaKey && !e.ctrlKey) {
        setMode('select');
      } else if (e.key === 'Escape') {
        setContextMenu(null);
        setEditingEdge(null);
        setEditingTitleNodeId(null);
        setEditingRemarkNodeId(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpacePressed(false);
      if (e.key === 'Shift') setShiftPressed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (!contextMenu) return;
    const close = () => setContextMenu(null);
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [contextMenu]);

  const effectiveCanvas = useMemo<Canvas>(() => {
    const hasNodeDrag = Object.keys(draggingNodeOffsets).length > 0;
    if (!hasNodeDrag && !draggingFrameOffset && !resizingFrame && !resizingNode) return canvas;

    const frames = canvas.frames.map((f) => {
      let next = f;
      if (draggingFrameOffset && draggingFrameOffset.frameId === f.id) {
        next = {
          ...next,
          x: f.x + draggingFrameOffset.dx,
          y: f.y + draggingFrameOffset.dy,
        };
      }
      if (resizingFrame && resizingFrame.frameId === f.id) {
        next = {
          ...next,
          width: resizingFrame.width,
          height: resizingFrame.height,
        };
      }
      return next;
    });

    const nodes = canvas.nodes.map((n) => {
      let next = n;
      const off = draggingNodeOffsets[n.id];
      if (off) {
        next = { ...next, x: next.x + off.x, y: next.y + off.y };
      } else if (draggingFrameOffset && n.frameId === draggingFrameOffset.frameId) {
        next = {
          ...next,
          x: next.x + draggingFrameOffset.dx,
          y: next.y + draggingFrameOffset.dy,
        };
      }
      if (resizingNode && resizingNode.nodeId === n.id) {
        next = {
          ...next,
          width: resizingNode.width,
          height: resizingNode.height,
        };
      }
      return next;
    });

    return { ...canvas, frames, nodes };
  }, [canvas, draggingNodeOffsets, draggingFrameOffset, resizingFrame, resizingNode]);

  // Mouse Wheel -> Crisp cursor-centered Zoom!
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setContextMenu(null);
      const vp = viewportRef.current;
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 32;
      else if (e.deltaMode === 2) delta *= 400;
      const clamped = Math.max(-140, Math.min(140, delta));

      const sensitivity = e.ctrlKey || e.metaKey ? 0.0045 : 0.002;
      const zoomFactor = Math.exp(-clamped * sensitivity);
      const rawNextZoom = Math.max(0.2, Math.min(2.5, vp.zoom * zoomFactor));
      let nextZoom = Math.round(rawNextZoom * 100) / 100;
      if (Math.abs(nextZoom - 1) <= 0.02) nextZoom = 1;
      if (nextZoom === vp.zoom) {
        // Ensure small wheel ticks still step cleanly by 2%
        nextZoom = Math.max(0.2, Math.min(2.5, vp.zoom + (clamped < 0 ? 0.04 : -0.04)));
        nextZoom = Math.round(nextZoom * 100) / 100;
      }

      const wx = (mx - vp.x) / vp.zoom;
      const wy = (my - vp.y) / vp.zoom;
      const nextVp: CanvasViewport = {
        zoom: nextZoom,
        x: Math.round(mx - wx * nextZoom),
        y: Math.round(my - wy * nextZoom),
      };
      updateLiveViewport(nextVp);
      scheduleViewportCommit(nextVp, false);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [containerRef, updateLiveViewport, scheduleViewportCommit]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    setContextMenu(null);
    setEditingEdge(null);

    const shouldMarquee =
      e.button === 0 && !spacePressed && (mode === 'select' || e.shiftKey);
    const shouldPan = e.button === 1 || (e.button === 0 && !shouldMarquee);

    if (shouldPan) {
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const startVp = { ...viewportRef.current };
      let moved = false;
      setIsPanning(true);

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) > 3) moved = true;
        if (moved) {
          updateLiveViewport({
            ...startVp,
            x: Math.round(startVp.x + dx),
            y: Math.round(startVp.y + dy),
          });
        }
      };
      const onUp = () => {
        setIsPanning(false);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        if (moved) {
          scheduleViewportCommit(viewportRef.current, true);
        } else {
          onSelect({ type: 'none' });
        }
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      return;
    }

    if (shouldMarquee) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      let moved = false;

      const onMove = (ev: PointerEvent) => {
        const cx = ev.clientX - rect.left;
        const cy = ev.clientY - rect.top;
        if (!moved && Math.hypot(cx - sx, cy - sy) > 4) moved = true;
        if (moved) setMarquee({ startX: sx, startY: sy, curX: cx, curY: cy });
      };

      const onUp = (ev: PointerEvent) => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);

        if (!moved) {
          onSelect({ type: 'none' });
          setMarquee(null);
          return;
        }

        const cx = ev.clientX - rect.left;
        const cy = ev.clientY - rect.top;
        const vp = viewportRef.current;
        const minX = (Math.min(sx, cx) - vp.x) / vp.zoom;
        const maxX = (Math.max(sx, cx) - vp.x) / vp.zoom;
        const minY = (Math.min(sy, cy) - vp.y) / vp.zoom;
        const maxY = (Math.max(sy, cy) - vp.y) / vp.zoom;

        const collapsedFrameIds = new Set(
          canvasRef.current.frames.filter((f) => f.collapsed).map((f) => f.id),
        );

        const hitIds = canvasRef.current.nodes
          .filter((n) => {
            if (n.frameId && collapsedFrameIds.has(n.frameId)) return false;
            return (
              n.x + n.width >= minX &&
              n.x <= maxX &&
              n.y + n.height >= minY &&
              n.y <= maxY
            );
          })
          .map((n) => n.id);

        onSelect(hitIds.length > 0 ? { type: 'nodes', ids: hitIds } : { type: 'none' });
        setMarquee(null);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    }
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: CanvasNode) => {
    if (e.button !== 0 || spacePressed) return;
    if ((e.target as HTMLElement).closest('.cf-port, .cf-node-resize, input, textarea, button')) {
      return;
    }
    e.stopPropagation();
    setContextMenu(null);

    let selectedIds: string[];
    if (e.shiftKey) {
      const prev = selection.type === 'nodes' ? selection.ids : [];
      selectedIds = prev.includes(node.id)
        ? prev.filter((id) => id !== node.id)
        : [...prev, node.id];
      onSelect(selectedIds.length > 0 ? { type: 'nodes', ids: selectedIds } : { type: 'none' });
      return;
    } else if (selection.type === 'nodes' && selection.ids.includes(node.id)) {
      selectedIds = selection.ids;
    } else {
      selectedIds = [node.id];
      onSelect({ type: 'nodes', ids: selectedIds });
    }

    const startWorld = screenToWorld(e.clientX, e.clientY);
    let lastDx = 0;
    let lastDy = 0;
    let didDrag = false;
    let dragRaf: number | null = null;

    const onMove = (ev: PointerEvent) => {
      const cur = screenToWorld(ev.clientX, ev.clientY);
      const dx = cur.x - startWorld.x;
      const dy = cur.y - startWorld.y;
      if (!didDrag && Math.hypot(dx, dy) < 3) return;
      didDrag = true;
      lastDx = dx;
      lastDy = dy;

      if (dragRaf === null) {
        dragRaf = window.requestAnimationFrame(() => {
          dragRaf = null;
          const offsets: Record<string, Point> = {};
          for (const id of selectedIds) offsets[id] = { x: Math.round(lastDx), y: Math.round(lastDy) };
          setDraggingNodeOffsets(offsets);

          if (selectedIds.length === 1) {
            const movedNode: CanvasNode = {
              ...node,
              x: node.x + lastDx,
              y: node.y + lastDy,
            };
            const hitFrame = findContainingFrame(movedNode, canvasRef.current.frames);
            setDropTargetFrameId(hitFrame?.id ?? null);
          }
        });
      }
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (dragRaf !== null) window.cancelAnimationFrame(dragRaf);
      setDraggingNodeOffsets({});
      setDropTargetFrameId(null);

      if (!didDrag) return;
      const dx = Math.round(lastDx);
      const dy = Math.round(lastDy);
      const idSet = new Set(selectedIds);

      onCommitCanvas((prev) => {
        let nextFrames = [...prev.frames];
        const nextNodes = prev.nodes.map((n) => {
          if (!idSet.has(n.id)) return n;
          const moved: CanvasNode = { ...n, x: n.x + dx, y: n.y + dy };
          const container = findContainingFrame(moved, nextFrames);
          moved.frameId = container ? container.id : null;
          if (container) {
            nextFrames = nextFrames.map((f) =>
              f.id === container.id ? expandFrameToContainNode(f, moved) : f,
            );
          }
          return moved;
        });
        return {
          ...prev,
          nodes: nextNodes,
          frames: nextFrames,
          updatedAt: new Date().toISOString(),
        };
      }, true);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Resize custom freeform card
  const handleNodeResizePointerDown = (e: React.PointerEvent, node: CanvasNode) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const startWorld = screenToWorld(e.clientX, e.clientY);
    const startW = node.width;
    const startH = node.height;
    let finalW = startW;
    let finalH = startH;

    const onMove = (ev: PointerEvent) => {
      const cur = screenToWorld(ev.clientX, ev.clientY);
      finalW = Math.max(200, Math.round(startW + (cur.x - startWorld.x)));
      finalH = Math.max(100, Math.round(startH + (cur.y - startWorld.y)));
      setResizingNode({ nodeId: node.id, width: finalW, height: finalH });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setResizingNode(null);
      onUpdateCustomNode(node.id, { width: finalW, height: finalH });
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleFrameHeaderPointerDown = (e: React.PointerEvent, frame: CanvasFrame) => {
    if (e.button !== 0 || spacePressed) return;
    if ((e.target as HTMLElement).closest('button, input, .cf-port')) return;
    e.stopPropagation();
    setContextMenu(null);

    onSelect({ type: 'frame', id: frame.id });
    const startWorld = screenToWorld(e.clientX, e.clientY);
    let lastDx = 0;
    let lastDy = 0;
    let didDrag = false;
    let dragRaf: number | null = null;

    const onMove = (ev: PointerEvent) => {
      const cur = screenToWorld(ev.clientX, ev.clientY);
      const dx = cur.x - startWorld.x;
      const dy = cur.y - startWorld.y;
      if (!didDrag && Math.hypot(dx, dy) < 3) return;
      didDrag = true;
      lastDx = dx;
      lastDy = dy;
      if (dragRaf === null) {
        dragRaf = window.requestAnimationFrame(() => {
          dragRaf = null;
          setDraggingFrameOffset({
            frameId: frame.id,
            dx: Math.round(lastDx),
            dy: Math.round(lastDy),
          });
        });
      }
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (dragRaf !== null) window.cancelAnimationFrame(dragRaf);
      setDraggingFrameOffset(null);
      if (!didDrag) return;
      const dx = Math.round(lastDx);
      const dy = Math.round(lastDy);

      onCommitCanvas((prev) => ({
        ...prev,
        frames: prev.frames.map((f) =>
          f.id === frame.id ? { ...f, x: f.x + dx, y: f.y + dy } : f,
        ),
        nodes: prev.nodes.map((n) =>
          n.frameId === frame.id ? { ...n, x: n.x + dx, y: n.y + dy } : n,
        ),
        updatedAt: new Date().toISOString(),
      }), true);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleFrameResizePointerDown = (e: React.PointerEvent, frame: CanvasFrame) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const startWorld = screenToWorld(e.clientX, e.clientY);
    const startW = frame.width;
    const startH = frame.height;
    let finalW = startW;
    let finalH = startH;

    const onMove = (ev: PointerEvent) => {
      const cur = screenToWorld(ev.clientX, ev.clientY);
      finalW = Math.max(260, Math.round(startW + (cur.x - startWorld.x)));
      finalH = Math.max(150, Math.round(startH + (cur.y - startWorld.y)));
      setResizingFrame({ frameId: frame.id, width: finalW, height: finalH });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setResizingFrame(null);
      onCommitCanvas((prev) => ({
        ...prev,
        frames: prev.frames.map((f) =>
          f.id === frame.id ? { ...f, width: finalW, height: finalH } : f,
        ),
        updatedAt: new Date().toISOString(),
      }), true);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handlePortPointerDown = (
    e: React.PointerEvent,
    sourceType: EndpointType,
    sourceId: string,
    sourcePort: PortSide,
  ) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    setContextMenu(null);

    const rect = getEndpointRect(effectiveCanvas, sourceType, sourceId);
    if (!rect) return;
    const startPoint = getPortPosition(rect, sourcePort);

    setConnecting({
      sourceType,
      sourceId,
      sourcePort,
      startPoint,
      currentPoint: startPoint,
    });

    const onMove = (ev: PointerEvent) => {
      const pt = screenToWorld(ev.clientX, ev.clientY);
      setConnecting((prev) => (prev ? { ...prev, currentPoint: pt } : null));
    };

    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);

      const elements = document.elementsFromPoint(ev.clientX, ev.clientY);

      let targetType: EndpointType | null = null;
      let targetId: string | null = null;
      let targetPort: PortSide | null = null;

      for (const el of elements) {
        const htmlEl = el as HTMLElement;
        if (
          htmlEl.dataset?.cfPortSide &&
          htmlEl.dataset?.cfEndpointId &&
          htmlEl.dataset?.cfEndpointType
        ) {
          targetType = htmlEl.dataset.cfEndpointType as EndpointType;
          targetId = htmlEl.dataset.cfEndpointId;
          targetPort = htmlEl.dataset.cfPortSide as PortSide;
          break;
        }
      }

      if (!targetId) {
        for (const el of elements) {
          const htmlEl = el as HTMLElement;
          if (htmlEl.dataset?.cfNodeId) {
            targetType = 'node';
            targetId = htmlEl.dataset.cfNodeId;
            break;
          }
        }
      }
      if (!targetId) {
        for (const el of elements) {
          const htmlEl = el as HTMLElement;
          if (htmlEl.dataset?.cfFrameId) {
            targetType = 'frame';
            targetId = htmlEl.dataset.cfFrameId;
            break;
          }
        }
      }

      setConnecting(null);

      if (!targetType || !targetId) return;
      if (targetType === sourceType && targetId === sourceId) return;

      const curCanvas = canvasRef.current;
      const targetRect = getEndpointRect(curCanvas, targetType, targetId);
      if (!targetRect) return;

      const resolvedTargetPort = targetPort ?? pickClosestPort(targetRect, startPoint);

      const duplicate = curCanvas.edges.some(
        (edge) =>
          edge.sourceType === sourceType &&
          edge.sourceId === sourceId &&
          edge.targetType === targetType &&
          edge.targetId === targetId,
      );
      if (duplicate) return;

      const newEdge: CanvasEdge = {
        id: `edge_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        sourceType,
        sourceId,
        sourcePort,
        targetType,
        targetId,
        targetPort: resolvedTargetPort,
        style: 'solid',
      };

      onCommitCanvas((prev) => ({
        ...prev,
        edges: [...prev.edges, newEdge],
        updatedAt: new Date().toISOString(),
      }), true);
      onSelect({ type: 'edge', id: newEdge.id });
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (e.dataTransfer.types.includes('application/x-cf-session-id')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    const sessionId = e.dataTransfer.getData('application/x-cf-session-id');
    if (!sessionId) return;
    e.preventDefault();
    const worldPt = screenToWorld(e.clientX, e.clientY);
    onDropSession(
      sessionId,
      Math.round(worldPt.x - DEFAULT_NODE_WIDTH / 2),
      Math.round(worldPt.y - DEFAULT_NODE_HEIGHT / 2),
    );
  };

  const openContextMenuAt = (
    e: React.MouseEvent,
    menu:
      | { target: 'canvas' }
      | { target: 'node'; nodeId: string }
      | { target: 'frame'; frameId: string }
      | { target: 'edge'; edgeId: string },
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.min(rect.width - 196, Math.max(8, e.clientX - rect.left));
    const y = Math.min(rect.height - 250, Math.max(8, e.clientY - rect.top));
    if (menu.target === 'canvas') {
      const w = screenToWorld(e.clientX, e.clientY);
      setContextMenu({ x, y, worldX: w.x, worldY: w.y, target: 'canvas' });
    } else {
      setContextMenu({ x, y, ...menu });
    }
  };

  const renderedEdges = useMemo(() => {
    const index = buildEndpointIndex(effectiveCanvas);
    return effectiveCanvas.edges
      .map((edge) => {
        const srcRect = getEndpointRectIndexed(index, edge.sourceType, edge.sourceId);
        const dstRect = getEndpointRectIndexed(index, edge.targetType, edge.targetId);
        if (!srcRect || !dstRect) return null;
        const start = getPortPosition(srcRect, edge.sourcePort);
        const end = getPortPosition(dstRect, edge.targetPort);
        const { d, mid } = getBezierPath(start, edge.sourcePort, end, edge.targetPort);
        return { edge, d, mid };
      })
      .filter((x): x is { edge: CanvasEdge; d: string; mid: Point } => x !== null);
  }, [effectiveCanvas]);

  const collapsedFrameIds = useMemo(
    () => new Set(effectiveCanvas.frames.filter((f) => f.collapsed).map((f) => f.id)),
    [effectiveCanvas.frames],
  );

  const selectedNodeIds = selection.type === 'nodes' ? new Set(selection.ids) : new Set<string>();
  const vp = liveViewport;
  const gridSpacing = Math.max(12, Math.round(24 * vp.zoom));

  const isEdgeRelated = (edge: CanvasEdge): boolean => {
    if (hoveredEndpoint) {
      if (
        (edge.sourceType === hoveredEndpoint.type && edge.sourceId === hoveredEndpoint.id) ||
        (edge.targetType === hoveredEndpoint.type && edge.targetId === hoveredEndpoint.id)
      ) {
        return true;
      }
    }
    if (selection.type === 'frame') {
      return (
        (edge.sourceType === 'frame' && edge.sourceId === selection.id) ||
        (edge.targetType === 'frame' && edge.targetId === selection.id)
      );
    }
    if (selection.type === 'nodes' && selection.ids.length === 1) {
      const nid = selection.ids[0];
      return (
        (edge.sourceType === 'node' && edge.sourceId === nid) ||
        (edge.targetType === 'node' && edge.targetId === nid)
      );
    }
    return false;
  };

  const zoomBy = (factor: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const cur = viewportRef.current;
    const nextZoom = Math.round(Math.max(0.2, Math.min(2.5, cur.zoom * factor)) * 100) / 100;
    const wx = (cx - cur.x) / cur.zoom;
    const wy = (cy - cur.y) / cur.zoom;
    const nextVp: CanvasViewport = {
      zoom: Math.abs(nextZoom - 1) <= 0.02 ? 1 : nextZoom,
      x: Math.round(cx - wx * nextZoom),
      y: Math.round(cy - wy * nextZoom),
    };
    updateLiveViewport(nextVp);
    scheduleViewportCommit(nextVp, true);
  };

  const canvasCursor = isPanning
    ? 'grabbing'
    : mode === 'select' || (shiftPressed && !spacePressed)
      ? 'crosshair'
      : 'grab';

  const contextNode =
    contextMenu?.target === 'node'
      ? canvas.nodes.find((n) => n.id === contextMenu.nodeId)
      : undefined;
  const contextFrame =
    contextMenu?.target === 'frame'
      ? canvas.frames.find((f) => f.id === contextMenu.frameId)
      : undefined;
  const contextEdge =
    contextMenu?.target === 'edge'
      ? canvas.edges.find((e) => e.id === contextMenu.edgeId)
      : undefined;

  const startEditNodeTitle = (node: CanvasNode) => {
    const info = getNodeDisplayInfo(node, notes, sessionsById);
    setEditingRemarkNodeId(null);
    setEditingTitleNodeId(node.id);
    setEditingTitleDraft(info.title);
    onSelect({ type: 'nodes', ids: [node.id] });
  };

  const startEditNodeRemark = (node: CanvasNode) => {
    const info = getNodeDisplayInfo(node, notes, sessionsById);
    setEditingTitleNodeId(null);
    setEditingRemarkNodeId(node.id);
    setEditingRemarkDraft(info.remark);
    onSelect({ type: 'nodes', ids: [node.id] });
  };

  return (
    <div
      ref={containerRef}
      className={`cf-canvas-wrap ${connecting ? 'cf-connecting' : ''}`}
      style={{
        cursor: canvasCursor,
        backgroundImage: 'radial-gradient(var(--cf-dot-color) 1.25px, transparent 1.25px)',
        backgroundSize: `${gridSpacing}px ${gridSpacing}px`,
        backgroundPosition: `${vp.x}px ${vp.y}px`,
      }}
      onPointerDown={handleCanvasPointerDown}
      onContextMenu={(e) => {
        if (e.target === e.currentTarget) {
          openContextMenuAt(e, { target: 'canvas' });
        }
      }}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {selection.type === 'nodes' && selection.ids.length >= 2 && (
        <div className="cf-selection-bar">
          <span style={{ fontSize: 12, fontWeight: 600, padding: '0 4px' }}>
            已选 {selection.ids.length} 个卡片
          </span>
          <div className="cf-divider" />
          <button className="cf-btn cf-btn-primary" onClick={onWrapSelectedNodes}>
            <BoxSelect size={13} />
            <span>套上并行外框 (G)</span>
          </button>
          <button className="cf-btn cf-btn-danger" onClick={() => onRemoveNodes(selection.ids)}>
            <Trash2 size={13} />
            <span>移除</span>
          </button>
        </div>
      )}

      {canvas.nodes.length === 0 && canvas.frames.length === 0 && (
        <div className="cf-empty-hint">
          <div className="cf-empty-card">
            <h3>开始规划你的 DeepSeek Harness 任务流程</h3>
            <p>
              既可以拖入 DSH 会话串联任务主线与并行外框，也可以随时添加<strong>普通思路卡片</strong>绘制分析流程图。
            </p>
            <div className="cf-empty-steps">
              <div>• <strong>滚轮缩放</strong>，<strong>按住空白处拖拽</strong>平移，<strong>Shift+拖拽</strong>框选多卡片</div>
              <div>• <strong>双击卡片标题</strong>修改对话/卡片名称，<strong>标题下方</strong>可独立填写备注</div>
              <div>• 按 <strong>N</strong> 添加自定义普通卡片，按 <strong>G</strong> 给选中卡片套上并行外框</div>
              <div>• 打开会话后，点击对话右上角<strong>「返回画布 ×」</strong>即可一键回到此处</div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 14 }}>
              {unplacedCount > 0 && (
                <button className="cf-btn cf-btn-primary" onClick={onImportAllUnplaced}>
                  <DownloadCloud size={14} />
                  <span>导入未入画布对话 ({unplacedCount})</span>
                </button>
              )}
              <button
                className="cf-btn cf-btn-outline"
                onClick={() => onCreateCustomNodeAt(160, 140)}
              >
                <FilePlus2 size={14} />
                <span>新建普通卡片</span>
              </button>
              <button
                className="cf-btn cf-btn-outline"
                onClick={() => onCreateFrameAt(180, 120)}
              >
                <FolderPlus size={14} />
                <span>新建并行外框</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className="cf-canvas-world"
        style={{
          transform: `translate(${vp.x}px, ${vp.y}px) scale(${vp.zoom})`,
        }}
      >
        {/* LAYER 1: Parallel Group Frames (外框) */}
        {effectiveCanvas.frames.map((frame) => {
          const palette = ACCENT_COLORS[frame.color] ?? ACCENT_COLORS.violet;
          const isSelected = selection.type === 'frame' && selection.id === frame.id;
          const isDropTarget = dropTargetFrameId === frame.id;
          const members = effectiveCanvas.nodes.filter((n) => n.frameId === frame.id);
          const effectiveRect = getEffectiveFrameRect(frame);

          return (
            <div
              key={frame.id}
              data-cf-frame-id={frame.id}
              className={`cf-frame ${isSelected ? 'cf-frame-selected' : ''} ${
                isDropTarget ? 'cf-frame-drop-target' : ''
              }`}
              style={{
                left: effectiveRect.x,
                top: effectiveRect.y,
                width: effectiveRect.width,
                height: effectiveRect.height,
                borderColor: palette.border,
                backgroundColor: palette.bgSoft,
                zIndex: 1,
              }}
              onMouseEnter={() => setHoveredEndpoint({ type: 'frame', id: frame.id })}
              onMouseLeave={() =>
                setHoveredEndpoint((prev) =>
                  prev?.type === 'frame' && prev.id === frame.id ? null : prev,
                )
              }
              onPointerDown={(e) => {
                if (e.target === e.currentTarget && e.button === 0) {
                  e.stopPropagation();
                  setContextMenu(null);
                  onSelect({ type: 'frame', id: frame.id });
                }
              }}
              onContextMenu={(e) => openContextMenuAt(e, { target: 'frame', frameId: frame.id })}
            >
              <div
                className="cf-frame-header"
                onPointerDown={(e) => handleFrameHeaderPointerDown(e, frame)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  setEditingFrameId(frame.id);
                  setEditingFrameDraft(frame.title);
                }}
              >
                <div className="cf-frame-title-group">
                  <Layers size={14} style={{ color: palette.accent, flexShrink: 0 }} />
                  {editingFrameId === frame.id ? (
                    <input
                      className="cf-frame-title-input"
                      autoFocus
                      value={editingFrameDraft}
                      onChange={(e) => setEditingFrameDraft(e.target.value)}
                      onBlur={() => {
                        const trimmed = editingFrameDraft.trim();
                        if (trimmed) {
                          onCommitCanvas((prev) => ({
                            ...prev,
                            frames: prev.frames.map((f) =>
                              f.id === frame.id ? { ...f, title: trimmed } : f,
                            ),
                            updatedAt: new Date().toISOString(),
                          }), true);
                        }
                        setEditingFrameId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                        if (e.key === 'Escape') setEditingFrameId(null);
                      }}
                    />
                  ) : (
                    <span className="cf-frame-title" style={{ color: palette.text }}>
                      {frame.title}
                    </span>
                  )}
                  {isDropTarget ? (
                    <span className="cf-frame-drop-pill">松手加入此分组</span>
                  ) : (
                    <span className="cf-frame-count" style={{ color: palette.text }}>
                      {members.length} 并行
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {!frame.collapsed && members.length > 0 && (
                    <button
                      className="cf-mini-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onArrangeFrame(frame.id, 'auto');
                      }}
                      title="按内部连线关系自动整齐排列框内卡片"
                    >
                      <Rows size={12} />
                    </button>
                  )}
                  <button
                    className="cf-mini-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCommitCanvas((prev) => ({
                        ...prev,
                        frames: prev.frames.map((f) =>
                          f.id === frame.id ? { ...f, collapsed: !f.collapsed } : f,
                        ),
                        updatedAt: new Date().toISOString(),
                      }), true);
                    }}
                    title={frame.collapsed ? '展开外框' : '折叠外框'}
                  >
                    {frame.collapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>
              </div>

              {frame.collapsed && (
                <div className="cf-frame-collapsed-body">
                  {members.length === 0
                    ? '空分组'
                    : members.map((m) => getNodeDisplayInfo(m, notes, sessionsById).title).join(' · ')}
                </div>
              )}

              {PORTS.map((port) => (
                <div
                  key={port}
                  className={`cf-port cf-port-frame cf-port-${port}`}
                  style={{ borderColor: palette.accent }}
                  data-cf-endpoint-type="frame"
                  data-cf-endpoint-id={frame.id}
                  data-cf-port-side={port}
                  title="拖拽此圆点，将整个并行外框连接到其他卡片或外框"
                  onPointerDown={(e) => handlePortPointerDown(e, 'frame', frame.id, port)}
                />
              ))}

              {!frame.collapsed && (
                <div
                  className="cf-frame-resize"
                  onPointerDown={(e) => handleFrameResizePointerDown(e, frame)}
                  title="拖拽调整外框大小"
                >
                  <svg width="10" height="10" viewBox="0 0 10 10">
                    <path
                      d="M9 1L1 9M9 5L5 9"
                      stroke={palette.accent}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              )}
            </div>
          );
        })}

        {/* LAYER 2: SVG Connections (Edges) */}
        <svg className="cf-edges-svg">
          <defs>
            <marker
              id="cf-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#94a3b8" />
            </marker>
            <marker
              id="cf-arrow-related"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#60a5fa" />
            </marker>
            <marker
              id="cf-arrow-active"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#3b82f6" />
            </marker>
          </defs>

          {renderedEdges.map(({ edge, d, mid }) => {
            const isSelected = selection.type === 'edge' && selection.id === edge.id;
            const related = !isSelected && isEdgeRelated(edge);
            return (
              <g
                key={edge.id}
                className={`cf-edge-group ${isSelected ? 'cf-edge-selected' : ''} ${
                  related ? 'cf-edge-related' : ''
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  setContextMenu(null);
                  onSelect({ type: 'edge', id: edge.id });
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onSelect({ type: 'edge', id: edge.id });
                  setEditingEdge({ id: edge.id, x: mid.x, y: mid.y, draft: edge.label ?? '' });
                }}
                onContextMenu={(e) => openContextMenuAt(e, { target: 'edge', edgeId: edge.id })}
              >
                <path d={d} className="cf-edge-hit" />
                <path
                  d={d}
                  className="cf-edge-path"
                  strokeDasharray={edge.style === 'dashed' ? '7 5' : undefined}
                  markerEnd={
                    isSelected
                      ? 'url(#cf-arrow-active)'
                      : related
                        ? 'url(#cf-arrow-related)'
                        : 'url(#cf-arrow)'
                  }
                />
              </g>
            );
          })}

          {connecting && (
            <path
              d={
                getBezierPath(
                  connecting.startPoint,
                  connecting.sourcePort,
                  connecting.currentPoint,
                  connecting.sourcePort === 'right'
                    ? 'left'
                    : connecting.sourcePort === 'left'
                      ? 'right'
                      : connecting.sourcePort === 'bottom'
                        ? 'top'
                        : 'bottom',
                ).d
              }
              className="cf-edge-preview"
              markerEnd="url(#cf-arrow-active)"
            />
          )}
        </svg>

        {renderedEdges.map(({ edge, mid }) =>
          editingEdge?.id === edge.id ? (
            <div
              key={`edit_lbl_${edge.id}`}
              className="cf-edge-inline-editor"
              style={{ left: mid.x, top: mid.y }}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <input
                autoFocus
                placeholder="输入连线标签..."
                value={editingEdge.draft}
                onChange={(e) =>
                  setEditingEdge((prev) => (prev ? { ...prev, draft: e.target.value } : null))
                }
                onBlur={() => {
                  onUpdateEdge(edge.id, { label: editingEdge.draft.trim() });
                  setEditingEdge(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                  if (e.key === 'Escape') setEditingEdge(null);
                }}
              />
            </div>
          ) : edge.label?.trim() ? (
            <div
              key={`lbl_${edge.id}`}
              className={`cf-edge-label-pill ${
                selection.type === 'edge' && selection.id === edge.id
                  ? 'cf-edge-label-pill-selected'
                  : ''
              }`}
              style={{ left: mid.x, top: mid.y }}
              onClick={(e) => {
                e.stopPropagation();
                onSelect({ type: 'edge', id: edge.id });
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setEditingEdge({ id: edge.id, x: mid.x, y: mid.y, draft: edge.label ?? '' });
              }}
            >
              {edge.label}
            </div>
          ) : null,
        )}

        {/* LAYER 3: Conversation Cards & Custom Freeform Cards (Nodes) */}
        {effectiveCanvas.nodes.map((node) => {
          if (node.frameId && collapsedFrameIds.has(node.frameId)) return null;
          const custom = isCustomNode(node);
          const info = getNodeDisplayInfo(node, notes, sessionsById);
          const session = !custom && node.sessionId ? sessionsById.get(node.sessionId) : undefined;
          const palette = ACCENT_COLORS[info.color] ?? ACCENT_COLORS.blue;
          const statusMeta = getStatusMeta(info.status);
          const isSelected = selectedNodeIds.has(node.id);
          const isRunning = Boolean(session?.running);

          return (
            <div
              key={node.id}
              data-cf-node-id={node.id}
              className={`cf-node ${custom ? 'cf-node-custom' : ''} ${
                isSelected ? 'cf-node-selected' : ''
              }`}
              style={{
                left: node.x,
                top: node.y,
                width: node.width,
                height: node.height,
                zIndex: isSelected ? 8 : 4,
              }}
              onMouseEnter={() => setHoveredEndpoint({ type: 'node', id: node.id })}
              onMouseLeave={() =>
                setHoveredEndpoint((prev) =>
                  prev?.type === 'node' && prev.id === node.id ? null : prev,
                )
              }
              onPointerDown={(e) => handleNodePointerDown(e, node)}
              onContextMenu={(e) => {
                if (!(selection.type === 'nodes' && selection.ids.includes(node.id))) {
                  onSelect({ type: 'nodes', ids: [node.id] });
                }
                openContextMenuAt(e, { target: 'node', nodeId: node.id });
              }}
            >
              <div className="cf-node-accent-bar" style={{ backgroundColor: palette.accent }} />
              <div className="cf-node-body">
                {/* Title Row: Double-click edits Conversation Name / Custom Card Title */}
                <div
                  className="cf-node-header"
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    startEditNodeTitle(node);
                  }}
                  title={
                    custom
                      ? '双击修改普通卡片标题'
                      : '双击修改对话名称（同步重命名 DSH 会话）'
                  }
                >
                  {editingTitleNodeId === node.id ? (
                    <input
                      className="cf-node-inline-input"
                      autoFocus
                      placeholder={custom ? '输入卡片标题...' : '输入新的对话名称...'}
                      value={editingTitleDraft}
                      onChange={(e) => setEditingTitleDraft(e.target.value)}
                      onBlur={() => {
                        const trimmed = editingTitleDraft.trim();
                        if (custom) {
                          onUpdateCustomNode(node.id, { title: trimmed || '自定义卡片' });
                        } else if (trimmed && node.sessionId) {
                          onRenameSessionTitle(node.sessionId, trimmed);
                        }
                        setEditingTitleNodeId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                        if (e.key === 'Escape') setEditingTitleNodeId(null);
                      }}
                    />
                  ) : (
                    <div className="cf-node-title">{info.title}</div>
                  )}
                  {!custom && (
                    <span
                      className={`cf-run-dot ${isRunning ? 'cf-run-dot-running' : 'cf-run-dot-idle'}`}
                      style={{ marginTop: 4 }}
                      title={isRunning ? '该会话正在运行中' : '空闲'}
                    />
                  )}
                </div>

                {/* Remark / Content Area BELOW Title */}
                {editingRemarkNodeId === node.id ? (
                  <textarea
                    className="cf-node-inline-textarea"
                    autoFocus
                    placeholder={custom ? '输入思路分析或卡片内容...' : '输入备注（显示在标题下方）...'}
                    value={editingRemarkDraft}
                    onChange={(e) => setEditingRemarkDraft(e.target.value)}
                    onBlur={() => {
                      if (custom) {
                        onUpdateCustomNode(node.id, { content: editingRemarkDraft });
                      } else if (node.sessionId) {
                        onUpdateNoteText(node.sessionId, editingRemarkDraft);
                      }
                      setEditingRemarkNodeId(null);
                    }}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                        (e.target as HTMLTextAreaElement).blur();
                      }
                      if (!custom && e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        (e.target as HTMLTextAreaElement).blur();
                      }
                      if (e.key === 'Escape') setEditingRemarkNodeId(null);
                    }}
                  />
                ) : info.remark ? (
                  <div
                    className={custom ? 'cf-node-custom-body' : 'cf-node-remark'}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      startEditNodeRemark(node);
                    }}
                    title={custom ? '双击编辑卡片内容' : '双击编辑备注'}
                  >
                    {info.remark}
                  </div>
                ) : (
                  <div
                    className="cf-node-remark-placeholder"
                    onClick={(e) => {
                      e.stopPropagation();
                      startEditNodeRemark(node);
                    }}
                  >
                    {custom ? '+ 点击编写思路内容...' : '+ 添加备注...'}
                  </div>
                )}

                <div className="cf-node-footer">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                    {custom ? (
                      <span className="cf-custom-tag">
                        <FileText size={9} />
                        普通卡片
                      </span>
                    ) : info.remark ? (
                      <span className="cf-note-tag">
                        <StickyNote size={9} />
                        备注
                      </span>
                    ) : null}
                    {statusMeta.value !== 'none' && (
                      <span
                        className="cf-status-pill"
                        style={{ background: statusMeta.bg, color: statusMeta.color }}
                      >
                        {statusMeta.label}
                      </span>
                    )}
                  </div>
                  <div className="cf-node-quick-actions">
                    <button
                      className="cf-node-open-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditNodeRemark(node);
                      }}
                      title={custom ? '编辑内容' : '编辑备注'}
                    >
                      <Pencil size={10} />
                    </button>
                    {!custom && node.sessionId && (
                      <button
                        className="cf-node-open-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenSession(node.sessionId!);
                        }}
                        title="跳转到此 DSH 对话"
                      >
                        <ExternalLink size={10} />
                        <span>打开</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Resize handle for custom freeform cards */}
              {custom && (
                <div
                  className="cf-node-resize"
                  onPointerDown={(e) => handleNodeResizePointerDown(e, node)}
                  title="拖拽调整卡片大小"
                >
                  <svg width="9" height="9" viewBox="0 0 10 10">
                    <path
                      d="M9 1L1 9M9 5L5 9"
                      stroke={palette.accent}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              )}

              {PORTS.map((port) => (
                <div
                  key={port}
                  className={`cf-port cf-port-${port}`}
                  data-cf-endpoint-type="node"
                  data-cf-endpoint-id={node.id}
                  data-cf-port-side={port}
                  title="拖拽此圆点连接到其他卡片或并行外框"
                  onPointerDown={(e) => handlePortPointerDown(e, 'node', node.id, port)}
                />
              ))}
            </div>
          );
        })}
      </div>

      {marquee && (
        <div
          className="cf-marquee"
          style={{
            left: Math.min(marquee.startX, marquee.curX),
            top: Math.min(marquee.startY, marquee.curY),
            width: Math.abs(marquee.curX - marquee.startX),
            height: Math.abs(marquee.curY - marquee.startY),
          }}
        />
      )}

      {/* Right-Click Context Menu */}
      {contextMenu && (
        <div
          className="cf-context-menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          {contextMenu.target === 'canvas' && (
            <>
              <button
                className="cf-context-item"
                onClick={() => {
                  onCreateCustomNodeAt(contextMenu.worldX - 124, contextMenu.worldY - 62);
                  setContextMenu(null);
                }}
              >
                <FilePlus2 size={13} />
                <span>在此处新建普通卡片 (N)</span>
              </button>
              <button
                className="cf-context-item"
                onClick={() => {
                  onCreateFrameAt(contextMenu.worldX - 160, contextMenu.worldY - 100);
                  setContextMenu(null);
                }}
              >
                <FolderPlus size={13} />
                <span>在此处新建并行外框</span>
              </button>
              <div className="cf-context-sep" />
              <button
                className="cf-context-item"
                onClick={() => {
                  onAutoLayout();
                  setContextMenu(null);
                }}
              >
                <LayoutGrid size={13} />
                <span>自动排版</span>
              </button>
              <button
                className="cf-context-item"
                onClick={() => {
                  onFitView();
                  setContextMenu(null);
                }}
              >
                <Maximize2 size={13} />
                <span>适应全部内容</span>
              </button>
              <div className="cf-context-sep" />
              <button
                className="cf-context-item"
                onClick={() => {
                  setMode((m) => (m === 'pan' ? 'select' : 'pan'));
                  setContextMenu(null);
                }}
              >
                {mode === 'pan' ? <MousePointer2 size={13} /> : <Hand size={13} />}
                <span>切换为{mode === 'pan' ? '框选模式 (V)' : '抓手平移 (H)'}</span>
              </button>
            </>
          )}

          {contextMenu.target === 'node' && contextNode && (
            <>
              <button
                className="cf-context-item"
                onClick={() => {
                  startEditNodeTitle(contextNode);
                  setContextMenu(null);
                }}
              >
                <Pencil size={13} />
                <span>{isCustomNode(contextNode) ? '修改卡片标题' : '修改对话名称'}</span>
              </button>
              <button
                className="cf-context-item"
                onClick={() => {
                  startEditNodeRemark(contextNode);
                  setContextMenu(null);
                }}
              >
                <StickyNote size={13} />
                <span>{isCustomNode(contextNode) ? '编辑卡片内容' : '编辑下方备注'}</span>
              </button>
              {!isCustomNode(contextNode) && contextNode.sessionId && (
                <button
                  className="cf-context-item"
                  onClick={() => {
                    onOpenSession(contextNode.sessionId!);
                    setContextMenu(null);
                  }}
                >
                  <ExternalLink size={13} />
                  <span>跳转到此 DSH 对话</span>
                </button>
              )}
              <div className="cf-context-sep" />
              <button
                className="cf-context-item"
                onClick={() => {
                  const ids =
                    selection.type === 'nodes' && selection.ids.includes(contextNode.id)
                      ? selection.ids
                      : [contextNode.id];
                  onWrapNodeIds(ids);
                  setContextMenu(null);
                }}
              >
                <BoxSelect size={13} />
                <span>套入并行外框</span>
              </button>
              {contextNode.frameId && (
                <button
                  className="cf-context-item"
                  onClick={() => {
                    onDetachNodeFromFrame(contextNode.id);
                    setContextMenu(null);
                  }}
                >
                  <Ungroup size={13} />
                  <span>移出当前外框</span>
                </button>
              )}
              <div className="cf-context-sep" />
              <button
                className="cf-context-item cf-context-item-danger"
                onClick={() => {
                  const ids =
                    selection.type === 'nodes' && selection.ids.includes(contextNode.id)
                      ? selection.ids
                      : [contextNode.id];
                  onRemoveNodes(ids);
                  setContextMenu(null);
                }}
              >
                <Trash2 size={13} />
                <span>{isCustomNode(contextNode) ? '删除普通卡片' : '从画布移除'}</span>
              </button>
            </>
          )}

          {contextMenu.target === 'frame' && contextFrame && (
            <>
              <button
                className="cf-context-item"
                onClick={() => {
                  setEditingFrameId(contextFrame.id);
                  setEditingFrameDraft(contextFrame.title);
                  setContextMenu(null);
                }}
              >
                <Pencil size={13} />
                <span>重命名外框</span>
              </button>
              <button
                className="cf-context-item"
                onClick={() => {
                  onArrangeFrame(contextFrame.id, 'vertical');
                  setContextMenu(null);
                }}
              >
                <Rows size={13} />
                <span>框内纵向整齐排列</span>
              </button>
              <button
                className="cf-context-item"
                onClick={() => {
                  onArrangeFrame(contextFrame.id, 'horizontal');
                  setContextMenu(null);
                }}
              >
                <Columns size={13} />
                <span>框内横向整齐排列</span>
              </button>
              <button
                className="cf-context-item"
                onClick={() => {
                  onCommitCanvas((prev) => ({
                    ...prev,
                    frames: prev.frames.map((f) =>
                      f.id === contextFrame.id ? { ...f, collapsed: !f.collapsed } : f,
                    ),
                    updatedAt: new Date().toISOString(),
                  }), true);
                  setContextMenu(null);
                }}
              >
                {contextFrame.collapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
                <span>{contextFrame.collapsed ? '展开外框' : '折叠外框'}</span>
              </button>
              <div className="cf-context-sep" />
              <button
                className="cf-context-item"
                onClick={() => {
                  onUngroupFrame(contextFrame.id);
                  setContextMenu(null);
                }}
              >
                <Ungroup size={13} />
                <span>解散外框（保留卡片）</span>
              </button>
              <button
                className="cf-context-item cf-context-item-danger"
                onClick={() => {
                  onDeleteFrameWithNodes(contextFrame.id);
                  setContextMenu(null);
                }}
              >
                <Trash2 size={13} />
                <span>删除外框及框内卡片</span>
              </button>
            </>
          )}

          {contextMenu.target === 'edge' && contextEdge && (
            <>
              <button
                className="cf-context-item"
                onClick={() => {
                  const found = renderedEdges.find((r) => r.edge.id === contextEdge.id);
                  if (found) {
                    setEditingEdge({
                      id: contextEdge.id,
                      x: found.mid.x,
                      y: found.mid.y,
                      draft: contextEdge.label ?? '',
                    });
                  }
                  setContextMenu(null);
                }}
              >
                <Pencil size={13} />
                <span>编辑连线标签</span>
              </button>
              <button
                className="cf-context-item"
                onClick={() => {
                  onUpdateEdge(contextEdge.id, {
                    style: contextEdge.style === 'dashed' ? 'solid' : 'dashed',
                  });
                  setContextMenu(null);
                }}
              >
                <Layers size={13} />
                <span>切换为{contextEdge.style === 'dashed' ? '实线' : '虚线'}</span>
              </button>
              <button
                className="cf-context-item"
                onClick={() => {
                  onReverseEdge(contextEdge.id);
                  setContextMenu(null);
                }}
              >
                <ArrowLeftRight size={13} />
                <span>反转箭头方向</span>
              </button>
              <div className="cf-context-sep" />
              <button
                className="cf-context-item cf-context-item-danger"
                onClick={() => {
                  onDeleteEdge(contextEdge.id);
                  setContextMenu(null);
                }}
              >
                <Trash2 size={13} />
                <span>删除连线</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* Bottom-left Mode Switcher + Zoom Controls + Canvas Stats */}
      <div className="cf-hud-bar">
        <div className="cf-hud-group" title="切换画布鼠标模式（空白处拖拽行为）">
          <button
            className={`cf-mode-btn ${mode === 'pan' ? 'cf-mode-btn-active' : ''}`}
            onClick={() => setMode('pan')}
            title="抓手模式 (H)：按住空白处拖动画布，滚轮缩放，按住 Shift 拖拽可临时框选"
          >
            <Hand size={13} />
            <span>平移</span>
          </button>
          <button
            className={`cf-mode-btn ${mode === 'select' ? 'cf-mode-btn-active' : ''}`}
            onClick={() => setMode('select')}
            title="框选模式 (V)：拖拽空白处框选多个并行卡片，按住空格可临时平移"
          >
            <MousePointer2 size={13} />
            <span>框选</span>
          </button>
        </div>

        <div className="cf-hud-group">
          <button className="cf-mini-btn" onClick={() => zoomBy(0.84)} title="缩小">
            <Minus size={13} />
          </button>
          <button
            className="cf-zoom-pct"
            onClick={() => {
              const nextVp = { ...viewportRef.current, zoom: 1 };
              updateLiveViewport(nextVp);
              scheduleViewportCommit(nextVp, true);
            }}
            title="点击重置缩放为 100%（滚轮可直接缩放）"
          >
            {Math.round(vp.zoom * 100)}%
          </button>
          <button className="cf-mini-btn" onClick={() => zoomBy(1.2)} title="放大">
            <Plus size={13} />
          </button>
          <div className="cf-divider" style={{ height: 14 }} />
          <button className="cf-mini-btn" onClick={onFitView} title="适应视图 (F)">
            <Maximize2 size={13} />
          </button>
        </div>

        <div className="cf-stats-pill">
          <span>{canvas.nodes.length} 卡片</span>
          <span>·</span>
          <span>{canvas.frames.length} 外框</span>
          <span>·</span>
          <span>{canvas.edges.length} 连线</span>
        </div>
      </div>
    </div>
  );
};
