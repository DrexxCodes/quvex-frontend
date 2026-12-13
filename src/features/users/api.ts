import { api } from '@/lib/api';
import type { AccountChange, UserDetail, WithdrawalPage } from './types';

export const usersApi = {
  lookup: (token: string, email: string) => api<UserDetail>(`/admin/users?email=${encodeURIComponent(email)}`, { token }),
  withdrawals: (token: string, id: string, cursor: string | null) => api<WithdrawalPage>(`/admin/users/${id}/withdrawals?limit=10${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { token }),
  disable: (token: string, id: string, reason: string) => api<AccountChange>(`/admin/users/${id}/disable`, { method: 'POST', token, body: { reason } }),
  enable: (token: string, id: string) => api<AccountChange>(`/admin/users/${id}/enable`, { method: 'POST', token }),
  passwordReset: (token: string, id: string) => api<{ ok: true }>(`/admin/users/${id}/password-reset`, { method: 'POST', token }),
};
