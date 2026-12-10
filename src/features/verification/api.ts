import { api } from '@/lib/api';
import type { MyVerification, QueueItem, ReviewDetail, SubmitBody, VerificationStatus, VerificationSummary } from './types';

const qs = (o: Record<string, string | number | null | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
  return p.toString();
};

export const verificationApi = {
  me: (token: string) => api<MyVerification>('/verification/me', { token }),
  submit: (token: string, body: SubmitBody) => api<{ verification: VerificationSummary }>('/verification', { method: 'POST', token, body }).then((r) => r.verification),
  deleteDocs: (token: string) => api<{ deleted: number }>('/verification/documents', { method: 'DELETE', token }),
  alumni: (token: string, locationId: string) => api<MyVerification>('/verification/alumni', { method: 'POST', token, body: { locationId } }),

  queue: (token: string, status: VerificationStatus, cursor: string | null) =>
    api<{ items: QueueItem[]; nextCursor: string | null; counts: Record<string, number> }>(`/admin/verifications?${qs({ status, limit: 20, cursor })}`, { token }),
  review: (token: string, id: string) => api<{ verification: ReviewDetail }>(`/admin/verifications/${id}`, { token }).then((r) => r.verification),
  approve: (token: string, id: string) => api<{ ok: true }>(`/admin/verifications/${id}/approve`, { method: 'POST', token }),
  reject: (token: string, id: string, reason: string) => api<{ ok: true }>(`/admin/verifications/${id}/reject`, { method: 'POST', token, body: { reason } }),
  deleteReviewDocs: (token: string, id: string) => api<{ deleted: number }>(`/admin/verifications/${id}/delete-documents`, { method: 'POST', token }),
};
