import type {
  Canvas,
  CanvasFrame,
  CanvasNode,
  EndpointType,
  PortSide,
} from '../shared/types.js';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export const DEFAULT_NODE_WIDTH = 248;
export const DEFAULT_NODE_HEIGHT = 104;
export const COLLAPSED_FRAME_HEIGHT = 76;
export const FRAME_HEADER_HEIGHT = 46;
export const FRAME_PADDING = 22;

export function getEffectiveFrameRect(frame: CanvasFrame): Rect {
  return {
    x: frame.x,
    y: frame.y,
    width: frame.width,
    height: frame.collapsed ? COLLAPSED_FRAME_HEIGHT : frame.height,
  };
}

export interface EndpointIndex {
  nodes: Map<string, CanvasNode>;
  frames: Map<string, CanvasFrame>;
}

export function buildEndpointIndex(canvas: Canvas): EndpointIndex {
  const nodes = new Map<string, CanvasNode>();
  const frames = new Map<string, CanvasFrame>();
  for (const n of canvas.nodes) nodes.set(n.id, n);
  for (const f of canvas.frames) frames.set(f.id, f);
  return { nodes, frames };
}

export function getEndpointRectIndexed(
  index: EndpointIndex,
  type: EndpointType,
  id: string,
): Rect | null {
  if (type === 'node') {
    const node = index.nodes.get(id);
    if (!node) return null;
    if (node.frameId) {
      const frame = index.frames.get(node.frameId);
      if (frame?.collapsed) return getEffectiveFrameRect(frame);
    }
    return { x: node.x, y: node.y, width: node.width, height: node.height };
  }
  const frame = index.frames.get(id);
  if (!frame) return null;
  return getEffectiveFrameRect(frame);
}

export function getEndpointRect(
  canvas: Canvas,
  type: EndpointType,
  id: string,
): Rect | null {
  if (type === 'node') {
    const node = canvas.nodes.find((n) => n.id === id);
    if (!node) return null;
    // If node is inside a collapsed frame, route its edge to the collapsed frame instead
    if (node.frameId) {
      const frame = canvas.frames.find((f) => f.id === node.frameId);
      if (frame?.collapsed) {
        return getEffectiveFrameRect(frame);
      }
    }
    return { x: node.x, y: node.y, width: node.width, height: node.height };
  }
  const frame = canvas.frames.find((f) => f.id === id);
  if (!frame) return null;
  return getEffectiveFrameRect(frame);
}

export function getPortPosition(rect: Rect, port: PortSide): Point {
  switch (port) {
    case 'top':
      return { x: rect.x + rect.width / 2, y: rect.y };
    case 'right':
      return { x: rect.x + rect.width, y: rect.y + rect.height / 2 };
    case 'bottom':
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height };
    case 'left':
      return { x: rect.x, y: rect.y + rect.height / 2 };
  }
}

function getPortNormal(port: PortSide): Point {
  switch (port) {
    case 'top':
      return { x: 0, y: -1 };
    case 'right':
      return { x: 1, y: 0 };
    case 'bottom':
      return { x: 0, y: 1 };
    case 'left':
      return { x: -1, y: 0 };
  }
}

export function getBezierPath(
  start: Point,
  startPort: PortSide,
  end: Point,
  targetPort: PortSide,
): { d: string; mid: Point } {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy);
  const offset = Math.max(42, Math.min(180, dist * 0.42));

  const n1 = getPortNormal(startPort);
  const n2 = getPortNormal(targetPort);

  const c1x = start.x + n1.x * offset;
  const c1y = start.y + n1.y * offset;
  const c2x = end.x + n2.x * offset;
  const c2y = end.y + n2.y * offset;

  const d = `M ${start.x} ${start.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${end.x} ${end.y}`;

  // Cubic Bezier midpoint at t = 0.5
  const midX = 0.125 * start.x + 0.375 * c1x + 0.375 * c2x + 0.125 * end.x;
  const midY = 0.125 * start.y + 0.375 * c1y + 0.375 * c2y + 0.125 * end.y;

  return { d, mid: { x: midX, y: midY } };
}

export function pickClosestPort(targetRect: Rect, fromPoint: Point): PortSide {
  const ports: PortSide[] = ['left', 'right', 'top', 'bottom'];
  let best: PortSide = 'left';
  let bestDist = Infinity;
  for (const port of ports) {
    const pos = getPortPosition(targetRect, port);
    const d = Math.hypot(pos.x - fromPoint.x, pos.y - fromPoint.y);
    if (d < bestDist) {
      bestDist = d;
      best = port;
    }
  }
  return best;
}

export function computeFrameBoundsForNodes(nodes: CanvasNode[]): Rect {
  if (nodes.length === 0) {
    return { x: 120, y: 120, width: 320, height: 220 };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of nodes) {
    minX = Math.min(minX, n.x);
    minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + n.width);
    maxY = Math.max(maxY, n.y + n.height);
  }
  return {
    x: Math.round(minX - FRAME_PADDING),
    y: Math.round(minY - FRAME_HEADER_HEIGHT - 12),
    width: Math.max(296, Math.round(maxX - minX + FRAME_PADDING * 2)),
    height: Math.max(180, Math.round(maxY - minY + FRAME_HEADER_HEIGHT + FRAME_PADDING + 12)),
  };
}

export function expandFrameToContainNode(frame: CanvasFrame, node: CanvasNode): CanvasFrame {
  const minLeft = frame.x + FRAME_PADDING;
  const minTop = frame.y + FRAME_HEADER_HEIGHT + 8;
  const maxRight = frame.x + frame.width - FRAME_PADDING;
  const maxBottom = frame.y + frame.height - FRAME_PADDING;

  let x = frame.x;
  let y = frame.y;
  let right = frame.x + frame.width;
  let bottom = frame.y + frame.height;

  if (node.x < minLeft) x = node.x - FRAME_PADDING;
  if (node.y < minTop) y = node.y - FRAME_HEADER_HEIGHT - 8;
  if (node.x + node.width > maxRight) right = node.x + node.width + FRAME_PADDING;
  if (node.y + node.height > maxBottom) bottom = node.y + node.height + FRAME_PADDING;

  return {
    ...frame,
    x: Math.round(x),
    y: Math.round(y),
    width: Math.max(296, Math.round(right - x)),
    height: Math.max(176, Math.round(bottom - y)),
  };
}

export function arrangeFrameMembers(
  frame: CanvasFrame,
  members: CanvasNode[],
  direction: 'vertical' | 'horizontal' = 'vertical',
): { frame: CanvasFrame; nodes: CanvasNode[] } {
  if (members.length === 0) {
    return { frame, nodes: [] };
  }
  const gap = 18;
  const sorted = [...members].sort((a, b) =>
    direction === 'vertical' ? a.y - b.y || a.x - b.x : a.x - b.x || a.y - b.y,
  );

  let cursorX = frame.x + FRAME_PADDING;
  let cursorY = frame.y + FRAME_HEADER_HEIGHT + 12;
  let maxW = 0;
  let maxH = 0;

  const updatedNodes: CanvasNode[] = sorted.map((node) => {
    const placed: CanvasNode = {
      ...node,
      x: Math.round(cursorX),
      y: Math.round(cursorY),
      frameId: frame.id,
    };
    if (direction === 'vertical') {
      cursorY += node.height + gap;
      maxW = Math.max(maxW, node.width);
    } else {
      cursorX += node.width + gap;
      maxH = Math.max(maxH, node.height);
    }
    return placed;
  });

  const width =
    direction === 'vertical'
      ? Math.max(296, maxW + FRAME_PADDING * 2)
      : Math.max(296, cursorX - gap - frame.x + FRAME_PADDING);

  const height =
    direction === 'vertical'
      ? Math.max(176, cursorY - gap - frame.y + FRAME_PADDING)
      : Math.max(176, FRAME_HEADER_HEIGHT + 12 + maxH + FRAME_PADDING);

  return {
    frame: {
      ...frame,
      width: Math.round(width),
      height: Math.round(height),
      collapsed: false,
    },
    nodes: updatedNodes,
  };
}

export function findContainingFrame(
  node: CanvasNode,
  frames: CanvasFrame[],
): CanvasFrame | null {
  const cx = node.x + node.width / 2;
  const cy = node.y + node.height / 2;
  // Prefer smallest matching expanded frame
  let best: CanvasFrame | null = null;
  let bestArea = Infinity;
  for (const frame of frames) {
    if (frame.collapsed) continue;
    if (
      cx >= frame.x &&
      cx <= frame.x + frame.width &&
      cy >= frame.y &&
      cy <= frame.y + frame.height
    ) {
      const area = frame.width * frame.height;
      if (area < bestArea) {
        bestArea = area;
        best = frame;
      }
    }
  }
  return best;
}

/**
 * Topological left-to-right stage layout that treats each Group Frame as a single
 * composite stage unit (arranging parallel cards vertically inside it) and lays out
 * standalone cards & frames cleanly by DAG depth.
 */
export function autoLayoutCanvas(canvas: Canvas): Canvas {
  // 1. First arrange members inside every frame
  const nextFramesMap = new Map<string, CanvasFrame>();
  const nextNodesMap = new Map<string, CanvasNode>();
  for (const n of canvas.nodes) nextNodesMap.set(n.id, { ...n });

  for (const f of canvas.frames) {
    const members = canvas.nodes.filter((n) => n.frameId === f.id);
    if (members.length > 0) {
      const arranged = arrangeFrameMembers(f, members, 'vertical');
      nextFramesMap.set(f.id, { ...arranged.frame, collapsed: f.collapsed });
      for (const m of arranged.nodes) nextNodesMap.set(m.id, m);
    } else {
      nextFramesMap.set(f.id, { ...f });
    }
  }

  // 2. Build top-level stage items: each frame is 1 item, each unframed node is 1 item
  type StageItem = {
    key: string;
    kind: 'frame' | 'node';
    id: string;
    width: number;
    height: number;
  };

  const items: StageItem[] = [];
  const itemByKey = new Map<string, StageItem>();

  for (const f of nextFramesMap.values()) {
    const rect = getEffectiveFrameRect(f);
    const item: StageItem = {
      key: `frame:${f.id}`,
      kind: 'frame',
      id: f.id,
      width: rect.width,
      height: rect.height,
    };
    items.push(item);
    itemByKey.set(item.key, item);
  }

  for (const n of nextNodesMap.values()) {
    if (n.frameId && nextFramesMap.has(n.frameId)) continue;
    const item: StageItem = {
      key: `node:${n.id}`,
      kind: 'node',
      id: n.id,
      width: n.width,
      height: n.height,
    };
    items.push(item);
    itemByKey.set(item.key, item);
  }

  const resolveStageKey = (type: EndpointType, id: string): string | null => {
    if (type === 'frame') {
      return nextFramesMap.has(id) ? `frame:${id}` : null;
    }
    const n = nextNodesMap.get(id);
    if (!n) return null;
    if (n.frameId && nextFramesMap.has(n.frameId)) {
      return `frame:${n.frameId}`;
    }
    return `node:${n.id}`;
  };

  // Build adjacency & in-degree for topological layering
  const adj = new Map<string, Set<string>>();
  const inDeg = new Map<string, number>();
  for (const item of items) {
    adj.set(item.key, new Set());
    inDeg.set(item.key, 0);
  }

  for (const edge of canvas.edges) {
    const src = resolveStageKey(edge.sourceType, edge.sourceId);
    const dst = resolveStageKey(edge.targetType, edge.targetId);
    if (!src || !dst || src === dst) continue;
    if (!adj.get(src)!.has(dst)) {
      adj.get(src)!.add(dst);
      inDeg.set(dst, (inDeg.get(dst) ?? 0) + 1);
    }
  }

  // Kahn's algorithm with longest-path rank assignment
  const rank = new Map<string, number>();
  const queue: string[] = [];
  for (const item of items) {
    rank.set(item.key, 0);
    if ((inDeg.get(item.key) ?? 0) === 0) {
      queue.push(item.key);
    }
  }

  const visited = new Set<string>();
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    visited.add(u);
    const r = rank.get(u) ?? 0;
    for (const v of adj.get(u) ?? []) {
      rank.set(v, Math.max(rank.get(v) ?? 0, r + 1));
      const nextIn = (inDeg.get(v) ?? 1) - 1;
      inDeg.set(v, nextIn);
      if (nextIn === 0) queue.push(v);
    }
  }

  // Cycle fallback: place any unvisited items at next rank
  for (const item of items) {
    if (!visited.has(item.key)) {
      rank.set(item.key, Math.max(0, rank.get(item.key) ?? 0));
    }
  }

  // Group items by rank column
  const columns = new Map<number, StageItem[]>();
  for (const item of items) {
    const col = rank.get(item.key) ?? 0;
    if (!columns.has(col)) columns.set(col, []);
    columns.get(col)!.push(item);
  }

  const sortedRanks = Array.from(columns.keys()).sort((a, b) => a - b);
  const colGap = 110;
  const rowGap = 36;
  let currentX = 80;

  for (const colRank of sortedRanks) {
    const colItems = columns.get(colRank)!;
    const totalHeight =
      colItems.reduce((sum, it) => sum + it.height, 0) + Math.max(0, colItems.length - 1) * rowGap;
    let currentY = Math.round(280 - totalHeight / 2);
    if (currentY < 60) currentY = 60;
    let maxColWidth = 0;

    for (const it of colItems) {
      if (it.kind === 'frame') {
        const frame = nextFramesMap.get(it.id)!;
        const dx = currentX - frame.x;
        const dy = currentY - frame.y;
        frame.x = Math.round(currentX);
        frame.y = Math.round(currentY);
        for (const n of nextNodesMap.values()) {
          if (n.frameId === frame.id) {
            n.x = Math.round(n.x + dx);
            n.y = Math.round(n.y + dy);
          }
        }
      } else {
        const node = nextNodesMap.get(it.id)!;
        node.x = Math.round(currentX);
        node.y = Math.round(currentY);
      }
      currentY += it.height + rowGap;
      maxColWidth = Math.max(maxColWidth, it.width);
    }

    currentX += maxColWidth + colGap;
  }

  // Update edges to clean left->right ports where appropriate
  const nextEdges = canvas.edges.map((e) => {
    const srcRect = getEndpointRect(
      {
        ...canvas,
        nodes: Array.from(nextNodesMap.values()),
        frames: Array.from(nextFramesMap.values()),
      },
      e.sourceType,
      e.sourceId,
    );
    const dstRect = getEndpointRect(
      {
        ...canvas,
        nodes: Array.from(nextNodesMap.values()),
        frames: Array.from(nextFramesMap.values()),
      },
      e.targetType,
      e.targetId,
    );
    if (!srcRect || !dstRect) return e;
    const srcCx = srcRect.x + srcRect.width / 2;
    const dstCx = dstRect.x + dstRect.width / 2;
    if (dstCx >= srcCx + 40) {
      return { ...e, sourcePort: 'right' as PortSide, targetPort: 'left' as PortSide };
    }
    return e;
  });

  return {
    ...canvas,
    nodes: Array.from(nextNodesMap.values()),
    frames: Array.from(nextFramesMap.values()),
    edges: nextEdges,
    updatedAt: new Date().toISOString(),
  };
}
