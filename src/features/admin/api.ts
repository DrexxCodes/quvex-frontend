import { api } from '@/lib/api';
import type { PlatformSettings } from '@/features/settings';
import type { AdminSummary, KeyTestReport, KeysInput, PaystackStatus, QueuePage, ReviewDetail } from './types';

/** Admin calls. Every one needs the admin's access token. */
export const adminApi = {
  summary: (token: string) => api<AdminSummary>('/admin/summary', { token }),

  settings: (token: string) => api<{ settings: PlatformSettings }>('/admin/settings', { token }).then((r) => r.settings),
  updateSettings: (token: string, patch: Partial<PlatformSettings>) => api<{ settings: PlatformSettings }>('/admin/settings', { method: 'PATCH', token, body: patch }).then((r) => r.settings),

  paystack: (token: string) => api<PaystackStatus>('/admin/paystack', { token }),
  /** Checks keys with Paystack without saving. Leave both out to test the saved key. */
  testPaystack: (token: string, keys: Pick<KeysInput, 'publicKey' | 'secretKey'> = {}) => api<KeyTestReport>('/admin/paystack/test', { method: 'POST', token, body: keys }),
  /** The secret key is verified live before anything is stored. Send only the keys being changed. */
  savePaystackKeys: (token: string, keys: KeysInput) => api<PaystackStatus>('/admin/paystack/keys', { method: 'PUT', token, body: keys }),

  queue: (token: string, query: string, signal?: AbortSignal) => api<QueuePage>(`/admin/approvals/products?${query}`, { token, ...(signal ? { signal } : {}) }),
  review: (token: string, id: string) => api<ReviewDetail>(`/admin/approvals/products/${id}`, { token }),
  approve: (token: string, id: string) => api<{ id: string; status: string }>(`/admin/approvals/products/${id}/approve`, { method: 'POST', token }),
  reject: (token: string, id: string, reason: string) => api<{ id: string; status: string }>(`/admin/approvals/products/${id}/reject`, { method: 'POST', token, body: { reason } }),
};
