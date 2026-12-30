import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const geometryEntry = path.resolve(__dirname, '../src/ui/geometry.ts');

async function loadGeometry() {
  const res = await build({
    entryPoints: [geometryEntry],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'neutral',
  });
  const code = res.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

test('autoLayoutCanvas arranges diamond subgraph (1->2, 1->3, 2->4, 3->4) inside frame with horizontal parallel middle row and outer frame edges', async () => {
  const { autoLayoutCanvas, DEFAULT_NODE_WIDTH, DEFAULT_NODE_HEIGHT } = await loadGeometry();

  assert.equal(DEFAULT_NODE_WIDTH, 248);
  assert.equal(DEFAULT_NODE_HEIGHT, 116);

  const canvas = {
    id: 'c1',
    name: 'Diamond Test',
    createdAt: '2026-12-30T00:00:00Z',
    updatedAt: '2026-12-30T00:00:00Z',
    viewport: { x: 0, y: 0, zoom: 1 },
    frames: [
      {
        id: 'frame-1',
        title: 'Parallel Analysis',
        x: 300,
        y: 100,
        width: 300,
        height: 400,
        color: 'violet',
      },
    ],
    nodes: [
      { id: 'outer-a', kind: 'session', sessionId: 'sa', x: 0, y: 0, width: DEFAULT_NODE_WIDTH, height: DEFAULT_NODE_HEIGHT, frameId: null },
      { id: 'n1', kind: 'custom', title: '1', x: 320, y: 150, width: DEFAULT_NODE_WIDTH, height: DEFAULT_NODE_HEIGHT, frameId: 'frame-1' },
      { id: 'n2', kind: 'custom', title: '2', x: 320, y: 280, width: DEFAULT_NODE_WIDTH, height: DEFAULT_NODE_HEIGHT, frameId: 'frame-1' },
      { id: 'n3', kind: 'custom', title: '3', x: 320, y: 410, width: DEFAULT_NODE_WIDTH, height: DEFAULT_NODE_HEIGHT, frameId: 'frame-1' },
      { id: 'n4', kind: 'custom', title: '4', x: 320, y: 540, width: DEFAULT_NODE_WIDTH, height: DEFAULT_NODE_HEIGHT, frameId: 'frame-1' },
      { id: 'outer-b', kind: 'session', sessionId: 'sb', x: 900, y: 0, width: DEFAULT_NODE_WIDTH, height: DEFAULT_NODE_HEIGHT, frameId: null },
    ],
    edges: [
      // Outer nodes connected to the Frame itself
      { id: 'e-in', sourceType: 'node', sourceId: 'outer-a', sourcePort: 'right', targetType: 'frame', targetId: 'frame-1', targetPort: 'left' },
      { id: 'e-out', sourceType: 'frame', sourceId: 'frame-1', sourcePort: 'right', targetType: 'node', targetId: 'outer-b', targetPort: 'left' },
      // Internal diamond: 1->2, 1->3, 2->4, 3->4
      { id: 'e-12', sourceType: 'node', sourceId: 'n1', sourcePort: 'right', targetType: 'node', targetId: 'n2', targetPort: 'left' },
      { id: 'e-13', sourceType: 'node', sourceId: 'n1', sourcePort: 'right', targetType: 'node', targetId: 'n3', targetPort: 'left' },
      { id: 'e-24', sourceType: 'node', sourceId: 'n2', sourcePort: 'right', targetType: 'node', targetId: 'n4', targetPort: 'left' },
      { id: 'e-34', sourceType: 'node', sourceId: 'n3', sourcePort: 'right', targetType: 'node', targetId: 'n4', targetPort: 'left' },
    ],
  };

  const laid = autoLayoutCanvas(canvas);
  const byId = Object.fromEntries(laid.nodes.map((n) => [n.id, n]));
  const frame = laid.frames[0];
  const edgesById = Object.fromEntries(laid.edges.map((e) => [e.id, e]));

  // Outer left-to-right flow preserved: outer-a -> frame-1 -> outer-b
  assert.ok(byId['outer-a'].x + byId['outer-a'].width < frame.x, 'outer-a is left of frame');
  assert.ok(frame.x + frame.width < byId['outer-b'].x, 'outer-b is right of frame');
  assert.equal(edgesById['e-in'].sourcePort, 'right');
  assert.equal(edgesById['e-in'].targetPort, 'left');
  assert.equal(edgesById['e-out'].sourcePort, 'right');
  assert.equal(edgesById['e-out'].targetPort, 'left');

  // Inside frame: n1 at top, n2 & n3 side-by-side horizontally in middle, n4 at bottom
  assert.ok(byId.n1.y < byId.n2.y, 'n1 above n2');
  assert.equal(byId.n2.y, byId.n3.y, 'n2 and n3 are aligned horizontally on the same row');
  assert.ok(
    Math.abs(byId.n2.x - byId.n3.x) >= DEFAULT_NODE_WIDTH + 20,
    'n2 and n3 are placed side-by-side without overlap',
  );
  assert.ok(byId.n4.y > byId.n2.y, 'n4 below n2 and n3');

  // n1 and n4 are horizontally centered relative to the [n2, n3] row
  const midX = (Math.min(byId.n2.x, byId.n3.x) + Math.max(byId.n2.x, byId.n3.x) + DEFAULT_NODE_WIDTH) / 2;
  assert.ok(Math.abs(byId.n1.x + DEFAULT_NODE_WIDTH / 2 - midX) <= 2, 'n1 centered over parallel row');
  assert.ok(Math.abs(byId.n4.x + DEFAULT_NODE_WIDTH / 2 - midX) <= 2, 'n4 centered under parallel row');

  // All 4 internal diamond edges use bottom -> top ports
  for (const eid of ['e-12', 'e-13', 'e-24', 'e-34']) {
    assert.equal(edgesById[eid].sourcePort, 'bottom', `${eid} sourcePort is bottom`);
    assert.equal(edgesById[eid].targetPort, 'top', `${eid} targetPort is top`);
  }

  // Frame encloses all 4 internal nodes
  for (const id of ['n1', 'n2', 'n3', 'n4']) {
    const n = byId[id];
    assert.ok(n.x >= frame.x && n.x + n.width <= frame.x + frame.width, `${id} horizontally inside frame`);
    assert.ok(n.y >= frame.y && n.y + n.height <= frame.y + frame.height, `${id} vertically inside frame`);
  }
});

test('autoLayoutCanvas handles cyclic loop inside frame (1->2, 1->3, 2->4, 3->4, 4->1) without collapsing', async () => {
  const { autoLayoutCanvas, DEFAULT_NODE_WIDTH, DEFAULT_NODE_HEIGHT } = await loadGeometry();

  const canvas = {
    id: 'c2',
    name: 'Cyclic Loop Test',
    createdAt: '2026-12-30T00:00:00Z',
    updatedAt: '2026-12-30T00:00:00Z',
    viewport: { x: 0, y: 0, zoom: 1 },
    frames: [
      { id: 'f1', title: 'Loop Frame', x: 100, y: 100, width: 300, height: 300, color: 'blue' },
    ],
    nodes: [
      { id: 'n1', kind: 'custom', title: '1', x: 120, y: 120, width: DEFAULT_NODE_WIDTH, height: DEFAULT_NODE_HEIGHT, frameId: 'f1' },
      { id: 'n2', kind: 'custom', title: '2', x: 120, y: 260, width: DEFAULT_NODE_WIDTH, height: DEFAULT_NODE_HEIGHT, frameId: 'f1' },
      { id: 'n3', kind: 'custom', title: '3', x: 120, y: 400, width: DEFAULT_NODE_WIDTH, height: DEFAULT_NODE_HEIGHT, frameId: 'f1' },
      { id: 'n4', kind: 'custom', title: '4', x: 120, y: 540, width: DEFAULT_NODE_WIDTH, height: DEFAULT_NODE_HEIGHT, frameId: 'f1' },
    ],
    edges: [
      { id: 'e12', sourceType: 'node', sourceId: 'n1', sourcePort: 'bottom', targetType: 'node', targetId: 'n2', targetPort: 'top' },
      { id: 'e13', sourceType: 'node', sourceId: 'n1', sourcePort: 'bottom', targetType: 'node', targetId: 'n3', targetPort: 'top' },
      { id: 'e24', sourceType: 'node', sourceId: 'n2', sourcePort: 'bottom', targetType: 'node', targetId: 'n4', targetPort: 'top' },
      { id: 'e34', sourceType: 'node', sourceId: 'n3', sourcePort: 'bottom', targetType: 'node', targetId: 'n4', targetPort: 'top' },
      { id: 'e41', sourceType: 'node', sourceId: 'n4', sourcePort: 'bottom', targetType: 'node', targetId: 'n1', targetPort: 'top' },
    ],
  };

  const laid = autoLayoutCanvas(canvas);
  const byId = Object.fromEntries(laid.nodes.map((n) => [n.id, n]));
  const edgesById = Object.fromEntries(laid.edges.map((e) => [e.id, e]));

  assert.ok(byId.n1.y < byId.n2.y);
  assert.equal(byId.n2.y, byId.n3.y, 'parallel nodes remain side-by-side even with cycle back-edge');
  assert.ok(byId.n4.y > byId.n2.y);
  assert.equal(edgesById.e41.sourcePort, 'right', 'back-edge loops cleanly along right side');
  assert.equal(edgesById.e41.targetPort, 'right');
});
