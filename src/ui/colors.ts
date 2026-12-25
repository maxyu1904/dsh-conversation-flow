import type { AccentColor, NodeStatus } from '../shared/types.js';

export interface ColorTokens {
  label: string;
  accent: string;
  border: string;
  bgSoft: string;
  text: string;
}

export const ACCENT_COLORS: Record<AccentColor, ColorTokens> = {
  slate: {
    label: '中性灰',
    accent: '#64748b',
    border: 'rgba(100, 116, 139, 0.55)',
    bgSoft: 'rgba(100, 116, 139, 0.08)',
    text: '#64748b',
  },
  blue: {
    label: '海洋蓝',
    accent: '#3b82f6',
    border: 'rgba(59, 130, 246, 0.55)',
    bgSoft: 'rgba(59, 130, 246, 0.08)',
    text: '#3b82f6',
  },
  violet: {
    label: '极光紫',
    accent: '#8b5cf6',
    border: 'rgba(139, 92, 246, 0.55)',
    bgSoft: 'rgba(139, 92, 246, 0.09)',
    text: '#8b5cf6',
  },
  emerald: {
    label: '翡翠绿',
    accent: '#10b981',
    border: 'rgba(16, 185, 129, 0.55)',
    bgSoft: 'rgba(16, 185, 129, 0.08)',
    text: '#10b981',
  },
  amber: {
    label: '琥珀黄',
    accent: '#f59e0b',
    border: 'rgba(245, 158, 11, 0.55)',
    bgSoft: 'rgba(245, 158, 11, 0.09)',
    text: '#d97706',
  },
  rose: {
    label: '珊瑚红',
    accent: '#f43f5e',
    border: 'rgba(244, 63, 94, 0.55)',
    bgSoft: 'rgba(244, 63, 94, 0.08)',
    text: '#f43f5e',
  },
  cyan: {
    label: '青空蓝',
    accent: '#06b6d4',
    border: 'rgba(6, 182, 212, 0.55)',
    bgSoft: 'rgba(6, 182, 212, 0.08)',
    text: '#0891b2',
  },
};

export const ACCENT_COLOR_LIST: AccentColor[] = [
  'blue',
  'violet',
  'emerald',
  'amber',
  'rose',
  'cyan',
  'slate',
];

export interface StatusMeta {
  value: NodeStatus;
  label: string;
  color: string;
  bg: string;
}

export const NODE_STATUS_LIST: StatusMeta[] = [
  { value: 'none', label: '无状态', color: '#94a3b8', bg: 'rgba(148,163,184,0.14)' },
  { value: 'todo', label: '待处理', color: '#64748b', bg: 'rgba(100,116,139,0.16)' },
  { value: 'in_progress', label: '进行中', color: '#3b82f6', bg: 'rgba(59,130,246,0.16)' },
  { value: 'done', label: '已完成', color: '#10b981', bg: 'rgba(16,185,129,0.16)' },
  { value: 'blocked', label: '阻塞中', color: '#f43f5e', bg: 'rgba(244,63,94,0.16)' },
];

export function getStatusMeta(status?: NodeStatus): StatusMeta {
  return NODE_STATUS_LIST.find((s) => s.value === status) ?? NODE_STATUS_LIST[0];
}
