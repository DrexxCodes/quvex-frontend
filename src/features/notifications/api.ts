import { api } from '@/lib/api';
import type { Broadcast, NotificationPage, PushStatus, SendInput, SendResult } from './types';

export const notificationsApi = {
  list: (token: string, cursor: string | null, unreadOnly = false) => {
    const p = new URLSearchParams({ limit: '20' });
    if (cursor) p.set('cursor', cursor);
    if (unreadOnly) p.set('unread', 'true');
    return api<NotificationPage>(`/notifications?${p}`, { token });
  },
  unread: (token: string) => api<{ unread: number }>('/notifications/unread-count', { token }).then((r) => r.unread),
  markRead: (token: string, body: { ids: string[] } | { all: true }) => api<{ ok: true }>('/notifications/read', { method: 'POST', token, body }),
  remove: (token: string, id: string) => api<{ ok: true; removed: number }>(`/notifications/${id}`, { method: 'DELETE', token }),
  removeRead: (token: string) => api<{ ok: true; removed: number }>('/notifications/read', { method: 'DELETE', token }),
  registerDevice: (token: string, deviceToken: string) => api<{ ok: true }>('/notifications/devices', { method: 'POST', token, body: { token: deviceToken, platform: 'web' } }),
  removeDevice: (token: string, deviceToken: string) => api<{ ok: true }>('/notifications/devices', { method: 'DELETE', token, body: { token: deviceToken } }),

  // admin
  send: (token: string, body: SendInput) => api<SendResult>('/admin/notifications/send', { method: 'POST', token, body }),
  sent: (token: string, cursor: string | null) => api<{ items: Broadcast[]; nextCursor: string | null }>(`/admin/notifications/sent?limit=20${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { token }),
  status: (token: string) => api<PushStatus>('/admin/notifications/status', { token }),
};
