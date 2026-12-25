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
  /** Custom primary label (备注). When non-empty, displayed instead of the DSH session title. */
  note: string;
  /** Optional detailed memo shown in card body / inspector. */
  detail?: string;
  status?: NodeStatus;
  color?: AccentColor;
  updatedAt: string;
}

export interface CanvasNode {
  id: string;
  sessionId: string;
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

export interface PersistedState {
  version: 1;
  activeCanvasId: string;
  canvases: Canvas[];
  /** Keyed by DSH sessionId */
  notes: Record<string, ConversationNote>;
  /** Snapshot cache of sessions so archived/deleted sessions still retain metadata on existing canvases */
  sessionCache: Record<string, DshSession>;
}

export function getDisplayTitle(
  sessionId: string,
  note: ConversationNote | undefined,
  session: DshSession | undefined,
): { title: string; isCustomNote: boolean; originalTitle: string } {
  const cwdBase = session?.cwd
    ? session.cwd.replace(/[/\\]+$/, '').split(/[/\\]/).pop()
    : undefined;
  const originalTitle =
    session?.displayTitle?.trim() ||
    session?.title?.trim() ||
    cwdBase ||
    `会话 ${sessionId.slice(0, 8)}`;

  const customNote = note?.note?.trim();
  if (customNote) {
    return {
      title: customNote,
      isCustomNote: true,
      originalTitle,
    };
  }

  return {
    title: originalTitle,
    isCustomNote: false,
    originalTitle,
  };
}
