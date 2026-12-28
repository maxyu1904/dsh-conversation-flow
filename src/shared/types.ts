export type NodeKind = 'session' | 'custom';

export type NodeStatus = 'none' | 'todo' | 'in_progress' | 'done' | 'blocked';

export type AccentColor =
  | 'slate'
  | 'blue'
  | 'violet'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'cyan';

export type EndpointType = 'node' | 'frame';
export type PortSide = 'top' | 'right' | 'bottom' | 'left';

export interface DshWorkspace {
  id: string;
  title: string;
  path?: string;
}

export interface DshSession {
  id: string;
  title: string;
  displayTitle: string;
  cwd?: string;
  origin?: string;
  running: boolean;
  blank?: boolean;
  createdAt?: string;
  updatedAt?: string;
  /** Set ONLY when the session belongs to a real DSH workspace in workspace.json */
  workspaceId?: string;
  workspaceTitle?: string;
}

export interface ConversationNote {
  sessionId: string;
  /** Optional custom title override (when user edits the conversation title) */
  customTitle?: string;
  /** Remark shown BELOW the title (备注) */
  note: string;
  /** Optional longer detailed memo */
  detail?: string;
  status?: NodeStatus;
  color?: AccentColor;
  updatedAt: string;
}

export interface CanvasNode {
  id: string;
  /** 'session' (default when omitted) = linked DSH conversation; 'custom' = standalone freeform card */
  kind?: NodeKind;
  /** Present when kind !== 'custom' */
  sessionId?: string;
  /** Title for custom freeform cards (kind === 'custom') */
  title?: string;
  /** Remark / body content for custom freeform cards (kind === 'custom') */
  content?: string;
  /** Accent color for custom freeform cards */
  color?: AccentColor;
  /** Status badge for custom freeform cards */
  status?: NodeStatus;
  x: number;
  y: number;
  width: number;
  height: number;
  frameId?: string | null;
}

export interface CanvasFrame {
  id: string;
  title: string;
  note?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: AccentColor;
  collapsed?: boolean;
}

export interface CanvasEdge {
  id: string;
  sourceType: EndpointType;
  sourceId: string;
  sourcePort: PortSide;
  targetType: EndpointType;
  targetId: string;
  targetPort: PortSide;
  label?: string;
  style?: 'solid' | 'dashed';
}

export interface CanvasViewport {
  x: number;
  y: number;
  zoom: number;
}

export interface Canvas {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  viewport: CanvasViewport;
  nodes: CanvasNode[];
  frames: CanvasFrame[];
  edges: CanvasEdge[];
}

export interface UserPreferences {
  /** Persisted workspace filter in sidebar ('all' | '__ungrouped__' | workspaceId) */
  selectedWorkspaceId?: string;
}

export interface PersistedState {
  version: 1;
  activeCanvasId: string;
  canvases: Canvas[];
  /** Keyed by DSH sessionId */
  notes: Record<string, ConversationNote>;
  /** Snapshot cache of sessions so archived/deleted sessions still retain metadata on existing canvases */
  sessionCache: Record<string, DshSession>;
  /** Persisted UI preferences (such as selected workspace filter) */
  preferences?: UserPreferences;
}

export function isCustomNode(node: CanvasNode): boolean {
  return node.kind === 'custom' || !node.sessionId;
}

export function getSessionTitleInfo(
  sessionId: string,
  note: ConversationNote | undefined,
  session: DshSession | undefined,
): { title: string; isCustomTitle: boolean; originalTitle: string; remark: string } {
  const cwdBase = session?.cwd
    ? session.cwd.replace(/[/\\]+$/, '').split(/[/\\]/).pop()
    : undefined;
  const originalTitle =
    session?.displayTitle?.trim() ||
    session?.title?.trim() ||
    cwdBase ||
    `会话 ${sessionId.slice(0, 8)}`;

  const customTitle = note?.customTitle?.trim();
  const remark = note?.note?.trim() ?? '';

  if (customTitle) {
    return {
      title: customTitle,
      isCustomTitle: true,
      originalTitle,
      remark,
    };
  }

  return {
    title: originalTitle,
    isCustomTitle: false,
    originalTitle,
    remark,
  };
}

export function getNodeDisplayInfo(
  node: CanvasNode,
  notes: Record<string, ConversationNote>,
  sessionsById: Map<string, DshSession>,
): {
  title: string;
  remark: string;
  detail: string;
  isCustomCard: boolean;
  isCustomTitle: boolean;
  originalTitle: string;
  color: AccentColor;
  status: NodeStatus;
} {
  if (isCustomNode(node)) {
    return {
      title: node.title?.trim() || '自定义卡片',
      remark: node.content?.trim() || '',
      detail: '',
      isCustomCard: true,
      isCustomTitle: false,
      originalTitle: '',
      color: node.color ?? 'amber',
      status: node.status ?? 'none',
    };
  }
  const sid = node.sessionId!;
  const note = notes[sid];
  const session = sessionsById.get(sid);
  const info = getSessionTitleInfo(sid, note, session);
  return {
    title: info.title,
    remark: info.remark,
    detail: note?.detail?.trim() || '',
    isCustomCard: false,
    isCustomTitle: info.isCustomTitle,
    originalTitle: info.originalTitle,
    color: note?.color ?? 'blue',
    status: note?.status ?? 'none',
  };
}
