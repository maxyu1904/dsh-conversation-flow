import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { apply as applyHost, name as hostName } from '../lib/index.js';

function createMockResponse() {
  let statusCode = 0;
  let headers = {};
  let body = '';
  return {
    writeHead(code, hdrs = {}) {
      statusCode = code;
      headers = hdrs;
    },
    end(chunk = '') {
      body += chunk;
    },
    get status() {
      return statusCode;
    },
    get headers() {
      return headers;
    },
    json() {
      return JSON.parse(body);
    },
  };
}

function createMockRequest(method, url, jsonBody) {
  const payload = jsonBody === undefined ? '' : JSON.stringify(jsonBody);
  const stream = Readable.from(payload ? [Buffer.from(payload, 'utf8')] : []);
  stream.method = method;
  stream.url = url;
  return stream;
}

test('Host plugin registers DSH webServer routes, persists state, filters archived sessions, and lists/creates sessions', async () => {
  assert.equal(hostName, 'conversation-flow');
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-cf-test-'));
  const mockDshHome = path.join(tmpDir, 'dsh-home');
  await fs.mkdir(path.join(mockDshHome, 'storages'), { recursive: true });
  await fs.writeFile(
    path.join(mockDshHome, 'storages', 'workspace.json'),
    JSON.stringify({
      unit: { name: 'workspace', version: 3 },
      global: { workspaceIds: ['ws-1', 'ws-v3'], archivedSessionIds: ['sess-archived'] },
      tables: {
        workspaces: {
          'ws-1': {
            title: 'Project A',
            path: '/Users/dev/project-a',
            sessionIds: ['sess-1', 'sess-2', 'sess-archived'],
          },
          'ws-v3': {
            title: '',
            defaultEnvironmentId: 'env-1',
            sessionIds: [],
          },
        },
        environments: {
          'env-1': {
            resources: [{ kind: 'directory', path: '/Users/dev/multi-folder-ws' }],
          },
        },
      },
    }),
    'utf8',
  );

  const routes = new Map();
  let disposed = false;
  const createdSessions = [];

  const mockSessionController = {
    async list() {
      return {
        items: [
          {
            sessionId: 'sess-1',
            origin: 'user',
            cwd: '/Users/dev/project-a',
            running: true,
            updatedAt: '2026-12-25T10:00:00Z',
            projections: { values: { title: 'Understand project architecture' } },
          },
          {
            sessionId: 'sess-sub',
            origin: 'subagent',
            cwd: '/Users/dev/project-a',
            running: false,
            updatedAt: '2026-12-25T10:01:00Z',
            projections: { values: { title: 'Internal subagent' } },
          },
          {
            sessionId: 'sess-2',
            origin: 'user',
            cwd: '/Users/dev/project-a',
            running: false,
            updatedAt: '2026-12-25T10:05:00Z',
            projections: { values: { title: 'Fix auth bug' } },
          },
          {
            sessionId: 'sess-archived',
            origin: 'user',
            cwd: '/Users/dev/project-a',
            running: false,
            updatedAt: '2026-12-25T10:06:00Z',
            projections: { values: { title: 'Old archived chat' } },
          },
          {
            sessionId: 'sess-blank-vscode',
            origin: 'user',
            cwd: '/Users/dev/VSCode',
            running: false,
            blank: true,
            updatedAt: '2026-12-25T10:07:00Z',
            projections: { values: { title: '', blank: true } },
          },
        ],
      };
    },
    async create(params) {
      const id = `sess-new-${createdSessions.length + 1}`;
      createdSessions.push({ id, ...params });
      return { sessionId: id };
    },
    async rename({ sessionId, title }) {
      const item = createdSessions.find((s) => s.id === sessionId);
      if (item) item.title = title;
    },
  };

  const mockWebServer = {
    register(route) {
      routes.set(route.path, route.handler);
      return () => {
        routes.delete(route.path);
        disposed = true;
      };
    },
  };

  const services = {
    webServer: mockWebServer,
    sessionController: mockSessionController,
  };

  const effectCleanups = [];
  const mockCtx = {
    inject(deps, cb) {
      assert.deepEqual(deps, ['webServer']);
      cb(mockCtx);
    },
    get(key) {
      return services[key];
    },
    effect(fn) {
      const cleanup = fn();
      if (typeof cleanup === 'function') effectCleanups.push(cleanup);
    },
  };

  applyHost(mockCtx, { dataDir: path.join(tmpDir, 'data'), dshHome: mockDshHome });

  assert.ok(routes.has('/conversation-flow/state'), 'state route registered');
  assert.ok(routes.has('/conversation-flow/sessions'), 'sessions route registered');

  // 1. Initial GET state creates default canvas
  const stateHandler = routes.get('/conversation-flow/state');
  const res1 = createMockResponse();
  await stateHandler(createMockRequest('GET', '/conversation-flow/state'), res1);
  assert.equal(res1.status, 200);
  const initial = res1.json();
  assert.equal(initial.ok, true);
  assert.equal(initial.state.canvases.length, 1);

  // 2. PUT state saves frames, nodes (including custom cards), edges, preferences, and custom notes
  const updatedState = {
    ...initial.state,
    preferences: { selectedWorkspaceId: 'ws-1' },
    notes: {
      'sess-1': {
        sessionId: 'sess-1',
        customTitle: '了解项目结构',
        note: '先梳理插件机制',
        updatedAt: new Date().toISOString(),
      },
    },
  };
  updatedState.canvases[0].nodes.push({
    id: 'card-custom-1',
    kind: 'custom',
    title: '架构分析',
    content: '拆分并行任务再回归测试',
    color: 'amber',
    x: 100,
    y: 120,
    width: 248,
    height: 128,
  });
  updatedState.canvases[0].frames.push({
    id: 'frame-1',
    title: '阶段2：并行排查问题',
    x: 360,
    y: 80,
    width: 300,
    height: 260,
    color: 'violet',
  });
  updatedState.canvases[0].edges.push({
    id: 'edge-1',
    sourceType: 'node',
    sourceId: 'node-1',
    sourcePort: 'right',
    targetType: 'frame',
    targetId: 'frame-1',
    targetPort: 'left',
  });

  const resPut = createMockResponse();
  await stateHandler(
    createMockRequest('PUT', '/conversation-flow/state', { state: updatedState }),
    resPut,
  );
  assert.equal(resPut.status, 200);
  assert.equal(resPut.json().ok, true);

  // 3. GET state reloads persisted preferences, custom cards, remarks & frame connections
  const res2 = createMockResponse();
  await stateHandler(createMockRequest('GET', '/conversation-flow/state'), res2);
  assert.equal(res2.json().state.preferences.selectedWorkspaceId, 'ws-1');
  assert.equal(res2.json().state.notes['sess-1'].customTitle, '了解项目结构');
  assert.equal(res2.json().state.notes['sess-1'].note, '先梳理插件机制');
  assert.equal(res2.json().state.canvases[0].nodes[0].kind, 'custom');
  assert.equal(res2.json().state.canvases[0].frames[0].title, '阶段2：并行排查问题');
  assert.equal(res2.json().state.canvases[0].edges[0].targetType, 'frame');

  // 4. GET sessions excludes archived sessions (from workspace.json) and filters subagents by default
  const sessionsHandler = routes.get('/conversation-flow/sessions');
  const resSess1 = createMockResponse();
  await sessionsHandler(createMockRequest('GET', '/conversation-flow/sessions'), resSess1);
  assert.equal(resSess1.status, 200);
  const sess1Body = resSess1.json();
  assert.equal(sess1Body.sessions.length, 2);
  assert.equal(sess1Body.sessions[0].id, 'sess-2');
  assert.equal(sess1Body.sessions[0].workspaceTitle, 'Project A');
  assert.equal(sess1Body.workspaces.length, 2);
  assert.equal(sess1Body.workspaces[0].title, 'Project A');
  assert.equal(sess1Body.workspaces[1].title, 'multi-folder-ws');
  assert.equal(sess1Body.workspaces[1].path, '/Users/dev/multi-folder-ws');
  assert.ok(sess1Body.archivedSessionIds.includes('sess-archived'));
  assert.ok(sess1Body.blankSessionIds.includes('sess-blank-vscode'));
  assert.ok(!sess1Body.sessions.some((s) => s.id === 'sess-archived'));
  assert.ok(!sess1Body.sessions.some((s) => s.id === 'sess-blank-vscode'));

  const resSess2 = createMockResponse();
  await sessionsHandler(
    createMockRequest('GET', '/conversation-flow/sessions?includeSubagents=1'),
    resSess2,
  );
  assert.equal(resSess2.json().sessions.length, 3);
  assert.ok(!resSess2.json().sessions.some((s) => s.id === 'sess-archived'));

  // 5. POST sessions creates and renames a new DSH session
  const resCreate = createMockResponse();
  await sessionsHandler(
    createMockRequest('POST', '/conversation-flow/sessions', {
      title: 'Verify release',
      cwd: '/Users/dev/project-a',
    }),
    resCreate,
  );
  assert.equal(resCreate.status, 200);
  assert.equal(resCreate.json().session.displayTitle, 'Verify release');
  assert.equal(createdSessions[0].title, 'Verify release');

  // 5b. POST /conversation-flow/sessions/rename renames a DSH session
  assert.ok(routes.has('/conversation-flow/sessions/rename'), 'rename route registered');
  const renameHandler = routes.get('/conversation-flow/sessions/rename');
  const resRename = createMockResponse();
  await renameHandler(
    createMockRequest('POST', '/conversation-flow/sessions/rename', {
      sessionId: 'sess-new-1',
      title: 'Renamed Session Title',
    }),
    resRename,
  );
  assert.equal(resRename.status, 200);
  assert.equal(resRename.json().ok, true);
  assert.equal(createdSessions[0].title, 'Renamed Session Title');

  // 6. Disposing Cordis effects cleans up all webServer routes
  for (const cleanup of effectCleanups) cleanup();
  assert.equal(disposed, true);
  assert.equal(routes.size, 0);

  await fs.rm(tmpDir, { recursive: true, force: true });
});

test('Client bundle adheres to DSH __ModuleLoader__ envelope and registers sidebar.panellist + main slots', async () => {
  const clientCode = await fs.readFile(
    new URL('../client/client.js', import.meta.url),
    'utf8',
  );

  let loadedId = null;
  let loadedModule = null;

  const mockReact = {
    createElement: (...args) => ({ $$el: args }),
    Component: class Component {},
    memo: (c) => c,
    useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
    useEffect: () => {},
    useCallback: (fn) => fn,
    useMemo: (fn) => fn(),
    useRef: (v) => ({ current: v }),
    forwardRef: (fn) => fn,
  };

  const mockRequire = (id) => {
    if (id === 'react') return mockReact;
    if (id === 'react/jsx-runtime') {
      return { jsx: mockReact.createElement, jsxs: mockReact.createElement, Fragment: 'Fragment' };
    }
    throw new Error(`Unexpected external require: ${id}`);
  };

  globalThis.window = {
    __ModuleLoader__: {
      load({ id, factory }) {
        loadedId = id;
        loadedModule = factory(mockRequire);
      },
    },
  };

  try {
    const fn = new Function(clientCode);
    fn();

    assert.equal(loadedId, 'dsh-conversation-flow');
    assert.equal(loadedModule.name, 'conversation-flow');
    assert.deepEqual(loadedModule.inject, ['slots']);
    assert.equal(typeof loadedModule.apply, 'function');

    const registeredSlots = [];
    const injectedSlotNames = [];
    const cleanups = [];
    const mockClientCtx = {
      slots: {
        inject(slotName, factory) {
          injectedSlotNames.push(slotName);
          const off = factory();
          return () => off?.();
        },
        register(desc, comp) {
          registeredSlots.push({ desc, comp });
          return () => {
            registeredSlots.push({ unregistered: desc.name });
          };
        },
      },
      effect(fn) {
        const off = fn();
        if (typeof off === 'function') cleanups.push(off);
      },
      get() {
        return undefined;
      },
    };

    loadedModule.apply(mockClientCtx);

    const names = registeredSlots.map((r) => r.desc?.name).filter(Boolean);
    assert.ok(names.includes('main'), 'registered full-page main panel slot');
    assert.ok(names.includes('sidebar.panellist'), 'registered left sidebar panellist row');
    assert.ok(
      names.includes('conversation.session.header.actions'),
      'registered conversation header back-to-canvas close button',
    );
    assert.ok(injectedSlotNames.includes('conversation.session.header.actions'));

    const rowSlot = registeredSlots.find((r) => r.desc?.name === 'sidebar.panellist');
    assert.equal(rowSlot.desc.id, 'conversation-flow');
    assert.equal(rowSlot.desc.label(), '对话画布');

    for (const off of cleanups) off();
  } finally {
    delete globalThis.window;
  }
});
