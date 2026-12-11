import { api } from '@/lib/api';
import type { AdminCode, AdminCodeDetail, AdminSignup, MyReferrals, Page } from './types';

const page = (cursor: string | null) => `limit=20${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;

export const referralsApi = {
  mine: (token: string) => api<MyReferrals>('/referrals/me', { token }),
  generate: (token: string) => api<{ code: string; created: boolean }>('/referrals/me/code', { method: 'POST', token }),
  check: (code: string) => api<{ valid: boolean }>(`/referrals/check?code=${encodeURIComponent(code)}`),
  claim: (token: string, code: string) => api<{ status: string }>('/referrals/claim', { method: 'POST', token, body: { code } }),

  adminCodes: (token: string, cursor: string | null) => api<Page<AdminCode>>(`/admin/referrals?${page(cursor)}`, { token }),
  adminCode: (token: string, id: string) => api<AdminCodeDetail>(`/admin/referrals/${id}`, { token }),
  adminSignups: (token: string, id: string, cursor: string | null) => api<Page<AdminSignup>>(`/admin/referrals/${id}/signups?${page(cursor)}`, { token }),
};
