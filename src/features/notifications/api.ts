import { api } from '@/lib/api';
import type { NotificationPage } from './types';

export const notificationsApi = {
  list: (token: string, cursor: string | null, unreadOnly = false) => {
    const p = new URLSearchParams({ limit: '20' });
    if (cursor) p.set('cursor', cursor);
    if (unreadOnly) p.set('unread', 'true');
    return api<NotificationPage>(`/notifications?${p}`, { token });
  },
  unread: (token: string) => api<{ unread: number }>('/notifications/unread-count', { token }).then((r) => r.unread),
  markRead: (token: string, body: { ids: string[] } | { all: true }) => api<{ ok: true }>('/notifications/read', { method: 'POST', token, body }),
  registerDevice: (token: string, deviceToken: string) => api<{ ok: true }>('/notifications/devices', { method: 'POST', token, body: { token: deviceToken, platform: 'web' } }),
  removeDevice: (token: string, deviceToken: string) => api<{ ok: true }>('/notifications/devices', { method: 'DELETE', token, body: { token: deviceToken } }),
};
