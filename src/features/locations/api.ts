import { api } from '@/lib/api';
import type { AdminLocation, LocationKind, LocationNode } from './types';

export const locationsApi = {
  list: () => api<{ locations: LocationNode[] }>('/locations').then((r) => r.locations),
  adminList: (token: string) => api<{ locations: AdminLocation[] }>('/admin/locations', { token }).then((r) => r.locations),
  create: (token: string, body: { kind: LocationKind; parentId: string | null; name: string }) => api<{ location: AdminLocation }>('/admin/locations', { method: 'POST', token, body }).then((r) => r.location),
  update: (token: string, id: string, body: { name?: string; isActive?: boolean }) => api<{ location: AdminLocation }>(`/admin/locations/${id}`, { method: 'PATCH', token, body }).then((r) => r.location),
};
