import { api } from '@/lib/api';
import type { DevicesData } from './types';

export const devicesApi = {
  list: (token: string) => api<DevicesData>('/account/devices', { token }),
  revokeSession: (token: string, id: string) => api<{ ok: true; removed: number }>(`/account/sessions/${id}`, { method: 'DELETE', token }),
  revokeOthers: (token: string, keepDeviceId?: string) => api<{ ok: true; removed: number }>('/account/sessions/revoke-others', { method: 'POST', token, body: keepDeviceId ? { keepDeviceId } : {} }),
  revokePush: (token: string, id: string) => api<{ ok: true; removed: number }>(`/account/push-devices/${id}`, { method: 'DELETE', token }),
};
