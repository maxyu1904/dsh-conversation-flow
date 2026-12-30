import type {
  Canvas,
  CanvasEdge,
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
export const DEFAULT_NODE_HEIGHT = 116;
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
 * Computes cycle-safe topological ranks (0, 1, 2, ...) for a directed graph.
 * Returns both the rank map and the set of back-edge IDs (if any cycle exists).
 */
function computeTopologicalRanks(
  nodeIds: string[],
  edges: Array<{ id: string; source: string; target: string }>,
): { ranks: Map<string, number>; backEdgeIds: Set<string> } {
  const idSet = new Set(nodeIds);
  const adj = new Map<string, Array<{ id: string; target: string }>>();
  const inDeg = new Map<string, number>();

  for (const id of nodeIds) {
    adj.set(id, []);
    inDeg.set(id, 0);
  }
  for (const e of edges) {
    if (!idSet.has(e.source) || !idSet.has(e.target) || e.source === e.target) continue;
    adj.get(e.source)!.push({ id: e.id, target: e.target });
    inDeg.set(e.target, (inDeg.get(e.target) ?? 0) + 1);
  }

  // Detect back-edges via DFS so even cyclic graphs (e.g. 1->2, 1->3, 2->4, 3->4, 4->1) get clean ranks.
  // Start DFS from nodes with lowest in-degree first (preserving input order on ties).
  const startOrder = [...nodeIds].sort((a, b) => (inDeg.get(a) ?? 0) - (inDeg.get(b) ?? 0));
  const state = new Map<string, 0 | 1 | 2>(); // 0=unvisited, 1=visiting, 2=done
  const backEdgeIds = new Set<string>();

  const dfs = (u: string) => {
    state.set(u, 1);
    for (const edge of adj.get(u) ?? []) {
      const st = state.get(edge.target) ?? 0;
      if (st === 1) {
        backEdgeIds.add(edge.id);
      } else if (st === 0) {
        dfs(edge.target);
      }
    }
    state.set(u, 2);
  };

  for (const id of startOrder) {
    if ((state.get(id) ?? 0) === 0) dfs(id);
  }

  // Build DAG (without back-edges) and run Kahn's longest-path rank assignment
  const dagAdj = new Map<string, Set<string>>();
  const dagInDeg = new Map<string, number>();
  for (const id of nodeIds) {
    dagAdj.set(id, new Set());
    dagInDeg.set(id, 0);
  }
  for (const e of edges) {
    if (backEdgeIds.has(e.id)) continue;
    if (!idSet.has(e.source) || !idSet.has(e.target) || e.source === e.target) continue;
    if (!dagAdj.get(e.source)!.has(e.target)) {
      dagAdj.get(e.source)!.add(e.target);
      dagInDeg.set(e.target, (dagInDeg.get(e.target) ?? 0) + 1);
    }
  }

  const ranks = new Map<string, number>();
  const queue: string[] = [];
  for (const id of nodeIds) {
    ranks.set(id, 0);
    if ((dagInDeg.get(id) ?? 0) === 0) {
      queue.push(id);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    const r = ranks.get(u) ?? 0;
    for (const v of dagAdj.get(u) ?? []) {
      ranks.set(v, Math.max(ranks.get(v) ?? 0, r + 1));
      const nextIn = (dagInDeg.get(v) ?? 1) - 1;
      dagInDeg.set(v, nextIn);
      if (nextIn === 0) queue.push(v);
    }
  }

  return { ranks, backEdgeIds };
}

/**
 * Topology-aware layout for nodes inside a Group Frame.
 * - If internal edges exist (e.g., diamond 1->2, 1->3, 2->4, 3->4): places sequential layers
 *   top-to-bottom and parallel siblings within the same layer horizontally side-by-side (centered),
 *   returning crisp port overrides for internal edges.
 * - If no internal edges exist: stacks parallel members neatly in a vertical column.
 */
export function layoutFrameSubgraph(
  frame: CanvasFrame,
  members: CanvasNode[],
  allEdges: CanvasEdge[],
): {
  frame: CanvasFrame;
  nodes: CanvasNode[];
  edgePortOverrides: Map<string, { sourcePort: PortSide; targetPort: PortSide }>;
} {
  const edgePortOverrides = new Map<string, { sourcePort: PortSide; targetPort: PortSide }>();
  if (members.length === 0) {
    return { frame, nodes: [], edgePortOverrides };
  }

  const memberIds = new Set(members.map((m) => m.id));
  const internalEdges = allEdges.filter(
    (e) =>
      e.sourceType === 'node' &&
      e.targetType === 'node' &&
      memberIds.has(e.sourceId) &&
      memberIds.has(e.targetId) &&
      e.sourceId !== e.targetId,
  );

  // Pure unlinked parallel group -> clean vertical stack
  if (internalEdges.length === 0) {
    const arranged = arrangeFrameMembers(frame, members, 'vertical');
    return {
      frame: { ...arranged.frame, collapsed: frame.collapsed },
      nodes: arranged.nodes,
      edgePortOverrides,
    };
  }

  // Sort members deterministically by current top-to-bottom, left-to-right position
  const sortedMembers = [...members].sort((a, b) => a.y - b.y || a.x - b.x);
  const memberById = new Map(sortedMembers.map((m) => [m.id, m]));

  const { ranks } = computeTopologicalRanks(
    sortedMembers.map((m) => m.id),
    internalEdges.map((e) => ({ id: e.id, source: e.sourceId, target: e.targetId })),
  );

  // Group into horizontal rows by rank (top-to-bottom stages, parallel siblings side-by-side)
  const rowsMap = new Map<number, CanvasNode[]>();
  for (const m of sortedMembers) {
    const r = ranks.get(m.id) ?? 0;
    if (!rowsMap.has(r)) rowsMap.set(r, []);
    rowsMap.get(r)!.push(m);
  }

  const sortedRanks = Array.from(rowsMap.keys()).sort((a, b) => a - b);
  const colGap = 44;
  const rowGap = 62;

  // Order siblings inside each row by average parent index to minimize crossings
  const colIndexById = new Map<string, number>();
  const parentsById = new Map<string, string[]>();
  for (const e of internalEdges) {
    const sr = ranks.get(e.sourceId) ?? 0;
    const tr = ranks.get(e.targetId) ?? 0;
    if (tr > sr) {
      if (!parentsById.has(e.targetId)) parentsById.set(e.targetId, []);
      parentsById.get(e.targetId)!.push(e.sourceId);
    }
  }

  const orderedRows: CanvasNode[][] = [];
  for (const r of sortedRanks) {
    const row = [...rowsMap.get(r)!];
    row.sort((a, b) => {
      const pa = parentsById.get(a.id) ?? [];
      const pb = parentsById.get(b.id) ?? [];
      const avgA =
        pa.length > 0
          ? pa.reduce((s, id) => s + (colIndexById.get(id) ?? 0), 0) / pa.length
          : a.x;
      const avgB =
        pb.length > 0
          ? pb.reduce((s, id) => s + (colIndexById.get(id) ?? 0), 0) / pb.length
          : b.x;
      return avgA - avgB || a.x - b.x;
    });
    row.forEach((n, idx) => colIndexById.set(n.id, idx));
    orderedRows.push(row);
  }

  const rowWidths = orderedRows.map(
    (row) => row.reduce((sum, n) => sum + n.width, 0) + Math.max(0, row.length - 1) * colGap,
  );
  const maxRowWidth = Math.max(252, ...rowWidths);

  const innerLeft = frame.x + FRAME_PADDING;
  let cursorY = frame.y + FRAME_HEADER_HEIGHT + 16;
  const placedNodes: CanvasNode[] = [];
  const placedById = new Map<string, CanvasNode>();

  orderedRows.forEach((row, rowIdx) => {
    const rowW = rowWidths[rowIdx];
    let cursorX = innerLeft + Math.round((maxRowWidth - rowW) / 2);
    let maxRowH = 0;

    for (const node of row) {
      const placed: CanvasNode = {
        ...node,
        x: Math.round(cursorX),
        y: Math.round(cursorY),
        frameId: frame.id,
      };
      placedNodes.push(placed);
      placedById.set(placed.id, placed);
      cursorX += node.width + colGap;
      maxRowH = Math.max(maxRowH, node.height);
    }

    cursorY += maxRowH + rowGap;
  });

  const frameWidth = Math.max(296, Math.round(maxRowWidth + FRAME_PADDING * 2));
  const frameHeight = Math.max(
    180,
    Math.round(cursorY - rowGap - frame.y + FRAME_PADDING + 4),
  );

  // Assign crisp ports for internal edges:
  // forward (rank_dst > rank_src) -> bottom -> top
  // same-row -> right -> left (or left -> right)
  // cycle back-edge (rank_dst < rank_src) -> right -> right
  for (const e of internalEdges) {
    const sr = ranks.get(e.sourceId) ?? 0;
    const tr = ranks.get(e.targetId) ?? 0;
    if (tr > sr) {
      edgePortOverrides.set(e.id, { sourcePort: 'bottom', targetPort: 'top' });
    } else if (tr === sr) {
      const sn = placedById.get(e.sourceId) ?? memberById.get(e.sourceId);
      const tn = placedById.get(e.targetId) ?? memberById.get(e.targetId);
      if (sn && tn && tn.x >= sn.x) {
        edgePortOverrides.set(e.id, { sourcePort: 'right', targetPort: 'left' });
      } else {
        edgePortOverrides.set(e.id, { sourcePort: 'left', targetPort: 'right' });
      }
    } else {
      edgePortOverrides.set(e.id, { sourcePort: 'right', targetPort: 'right' });
    }
  }

  return {
    frame: {
      ...frame,
      width: frameWidth,
      height: frameHeight,
      collapsed: frame.collapsed,
    },
    nodes: placedNodes,
    edgePortOverrides,
  };
}

/**
 * Topological left-to-right stage layout that treats each Group Frame as a single
 * composite stage unit (using topology-aware top-to-bottom / parallel-horizontal
 * subgraph layout when a frame has internal connections) and lays out standalone
 * cards & frames cleanly by DAG depth.
 */
export function autoLayoutCanvas(canvas: Canvas): Canvas {
  // 1. Layout members inside every frame (respecting internal edges!)
  const nextFramesMap = new Map<string, CanvasFrame>();
  const nextNodesMap = new Map<string, CanvasNode>();
  const internalEdgePorts = new Map<string, { sourcePort: PortSide; targetPort: PortSide }>();
  for (const n of canvas.nodes) nextNodesMap.set(n.id, { ...n });

  for (const f of canvas.frames) {
    const members = canvas.nodes.filter((n) => n.frameId === f.id);
    if (members.length > 0) {
      const arranged = layoutFrameSubgraph(f, members, canvas.edges);
      nextFramesMap.set(f.id, arranged.frame);
      for (const m of arranged.nodes) nextNodesMap.set(m.id, m);
      for (const [edgeId, ports] of arranged.edgePortOverrides) {
        internalEdgePorts.set(edgeId, ports);
      }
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

  for (const f of nextFramesMap.values()) {
    const rect = getEffectiveFrameRect(f);
    items.push({
      key: `frame:${f.id}`,
      kind: 'frame',
      id: f.id,
      width: rect.width,
      height: rect.height,
    });
  }

  for (const n of nextNodesMap.values()) {
    if (n.frameId && nextFramesMap.has(n.frameId)) continue;
    items.push({
      key: `node:${n.id}`,
      kind: 'node',
      id: n.id,
      width: n.width,
      height: n.height,
    });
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

  const stageEdges: Array<{ id: string; source: string; target: string }> = [];
  for (const edge of canvas.edges) {
    const src = resolveStageKey(edge.sourceType, edge.sourceId);
    const dst = resolveStageKey(edge.targetType, edge.targetId);
    if (!src || !dst || src === dst) continue;
    stageEdges.push({ id: edge.id, source: src, target: dst });
  }

  const { ranks: rank } = computeTopologicalRanks(
    items.map((it) => it.key),
    stageEdges,
  );

  // Group items by rank column (left-to-right outer stages)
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

  // Vertically center columns relative to the tallest column
  const colHeights = sortedRanks.map((colRank) => {
    const colItems = columns.get(colRank)!;
    return (
      colItems.reduce((sum, it) => sum + it.height, 0) + Math.max(0, colItems.length - 1) * rowGap
    );
  });
  const maxColHeight = Math.max(240, ...colHeights);

  sortedRanks.forEach((colRank, colIdx) => {
    const colItems = columns.get(colRank)!;
    const totalHeight = colHeights[colIdx];
    let currentY = Math.round(60 + (maxColHeight - totalHeight) / 2);
    let maxColWidth = 0;

    for (const it of colItems) {
      if (it.kind === 'frame') {
        const frame = nextFramesMap.get(it.id)!;
        const dx = Math.round(currentX - frame.x);
        const dy = Math.round(currentY - frame.y);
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
  });

  // Update edge ports: preserve internal frame subgraph ports, route outer edges cleanly
  const laidOutCanvas: Canvas = {
    ...canvas,
    nodes: Array.from(nextNodesMap.values()),
    frames: Array.from(nextFramesMap.values()),
  };
  const endpointIdx = buildEndpointIndex(laidOutCanvas);

  const nextEdges = canvas.edges.map((e) => {
    const internalOverride = internalEdgePorts.get(e.id);
    if (internalOverride) {
      return {
        ...e,
        sourcePort: internalOverride.sourcePort,
        targetPort: internalOverride.targetPort,
      };
    }

    const srcRect = getEndpointRectIndexed(endpointIdx, e.sourceType, e.sourceId);
    const dstRect = getEndpointRectIndexed(endpointIdx, e.targetType, e.targetId);
    if (!srcRect || !dstRect) return e;
    const srcCx = srcRect.x + srcRect.width / 2;
    const dstCx = dstRect.x + dstRect.width / 2;
    const srcCy = srcRect.y + srcRect.height / 2;
    const dstCy = dstRect.y + dstRect.height / 2;

    if (dstCx >= srcCx + 40) {
      return { ...e, sourcePort: 'right' as PortSide, targetPort: 'left' as PortSide };
    }
    if (srcCx >= dstCx + 40) {
      return { ...e, sourcePort: 'left' as PortSide, targetPort: 'right' as PortSide };
    }
    if (dstCy >= srcCy) {
      return { ...e, sourcePort: 'bottom' as PortSide, targetPort: 'top' as PortSide };
    }
    return { ...e, sourcePort: 'top' as PortSide, targetPort: 'bottom' as PortSide };
  });

  return {
    ...laidOutCanvas,
    edges: nextEdges,
    updatedAt: new Date().toISOString(),
  };
}
