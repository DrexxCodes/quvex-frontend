import { api } from '@/lib/api';
import type { Iam, MemberPatch, TeamMember } from './types';

export const iamApi = {
  me: (token: string) => api<Iam>('/iam/me', { token, cache: 'no-store' }),
  team: (token: string) => api<{ items: TeamMember[] }>('/admin/team', { token }).then((r) => r.items),
  add: (token: string, body: { email: string; scopes: string[] }) => api<{ member: TeamMember }>('/admin/team', { method: 'POST', token, body }).then((r) => r.member),
  update: (token: string, userId: string, body: MemberPatch) => api<{ member: TeamMember }>(`/admin/team/${userId}`, { method: 'PATCH', token, body }).then((r) => r.member),
  remove: (token: string, userId: string) => api<{ ok: true }>(`/admin/team/${userId}`, { method: 'DELETE', token }),
};
