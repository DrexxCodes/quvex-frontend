import { api } from '@/lib/api';
import type { AttachmentDetail, Catalog, Conversation, ConversationDetail, ConversationPage, Evidence, ItemType, Message, MessagePage, PeerProfile, ReportReason, ReportTarget, TargetType } from './types';

const post = <T>(token: string, path: string, body: unknown = {}) => api<T>(path, { method: 'POST', token, body });

export const chatApi = {
  list: (token: string, cursor: string | null = null) => api<ConversationPage>(`/chat/conversations?limit=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { token }),
  unread: (token: string) => api<{ unread: number }>('/chat/unread-count', { token }).then((r) => r.unread),
  start: (token: string, target: { type: TargetType; id: string }) => post<{ conversation: Conversation }>(token, '/chat/conversations', { target }),
  detail: (token: string, id: string) => api<ConversationDetail>(`/chat/conversations/${id}`, { token }),
  /** Newest first page, or older ones with a cursor. */
  messages: (token: string, id: string, cursor: string | null) => api<MessagePage>(`/chat/conversations/${id}/messages?limit=30${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { token }),
  /** Everything after a moment, oldest first. */
  since: (token: string, id: string, since: string) => api<MessagePage>(`/chat/conversations/${id}/messages?since=${encodeURIComponent(since)}`, { token }),
  send: (token: string, id: string, body: { clientId: string; body: string; attachment?: { type: ItemType; id: string } }) => post<{ message: Message }>(token, `/chat/conversations/${id}/messages`, body),
  read: (token: string, id: string) => post<{ ok: true }>(token, `/chat/conversations/${id}/read`),
  mute: (token: string, id: string, muted: boolean) => post<{ ok: true }>(token, `/chat/conversations/${id}/mute`, { muted }),
  profile: (token: string, id: string, memberId: string) => api<{ profile: PeerProfile }>(`/chat/conversations/${id}/members/${memberId}/profile`, { token }).then((r) => r.profile),
  report: (token: string, id: string, body: { target: ReportTarget; reason: ReportReason; details: string | null }) => post<{ ok: true }>(token, `/chat/conversations/${id}/report`, body),

  createRoom: (token: string, body: { name: string; withChatIds: string[] }) => post<{ conversation: Conversation; inviteCode: string }>(token, '/chat/rooms', body),
  preview: (token: string, code: string) => api<{ name: string; memberCount: number; full: boolean; max: number }>(`/chat/rooms/preview/${encodeURIComponent(code)}`, { token }),
  join: (token: string, code: string) => post<{ conversationId: string; joined: boolean }>(token, '/chat/rooms/join', { code }),
  addMembers: (token: string, id: string, withChatIds: string[]) => post<ConversationDetail>(token, `/chat/conversations/${id}/members`, { withChatIds }),
  removeMember: (token: string, id: string, memberId: string) => api<{ ok: true }>(`/chat/conversations/${id}/members/${memberId}`, { method: 'DELETE', token }),
  leave: (token: string, id: string) => post<{ ok: true }>(token, `/chat/conversations/${id}/leave`),
  rename: (token: string, id: string, name: string) => api<{ conversation: Conversation }>(`/chat/conversations/${id}`, { method: 'PATCH', token, body: { name } }),
  invite: (token: string, id: string, action: 'create' | 'disable') => post<{ inviteCode: string | null }>(token, `/chat/conversations/${id}/invite`, { action }),

  catalog: (token: string, kind: ItemType, q: string) => api<Catalog>(`/chat/catalog?kind=${kind}&limit=40${q ? `&q=${encodeURIComponent(q)}` : ''}`, { token }),
  attachment: (token: string, type: ItemType, id: string) => api<{ item: AttachmentDetail }>(`/chat/attachments/${type}/${id}`, { token }).then((r) => r.item),

  // admin
  evidence: (token: string, reportId: string) => api<{ evidence: Evidence }>(`/admin/reports/${reportId}/chat`, { token }).then((r) => r.evidence),
};
