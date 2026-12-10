import { api } from '@/lib/api';
import { nairaToKobo } from '@/lib/format';
import type { Filters, MyPost, Page, PostInput, QueueItem, ReportReason, ReportTarget, RoommateAction, RoommateCardData, RoommatePostData } from './types';

const qs = (o: Record<string, string | number | null | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
  return p.toString();
};

export function feedQuery(f: Filters, cursor?: string | null): string {
  return qs({
    zoneId: f.zoneId, campusId: f.zoneId ? '' : f.campusId, lookingAs: f.lookingAs, gender: f.lookingAs ? '' : f.gender,
    minBudget: f.minNaira ? nairaToKobo(f.minNaira) : null, maxBudget: f.maxNaira ? nairaToKobo(f.maxNaira) : null,
    moveInFrom: f.moveInFrom, moveInTo: f.moveInTo, limit: 20, cursor,
  });
}

export const roommatesApi = {
  feed: (f: Filters, cursor: string | null) => api<Page<RoommateCardData>>(`/roommates?${feedQuery(f, cursor)}`),
  post: (ref: string, token?: string | null) => api<{ post: RoommatePostData }>(`/roommates/${ref}`, { token, cache: 'no-store' }).then((r) => r.post),
  contact: (token: string, ref: string) => api<{ phone: string; whatsapp: string | null; message: string }>(`/roommates/${ref}/contact`, { method: 'POST', token }),
  report: (token: string, body: { targetType: ReportTarget; targetId: string; reason: ReportReason; details: string | null }) => api<{ ok: true }>('/reports', { method: 'POST', token, body }),

  mine: (token: string) => api<{ items: MyPost[] }>('/roommates/mine', { token }).then((r) => r.items),
  create: (token: string, body: PostInput) => api<{ post: MyPost }>('/roommates', { method: 'POST', token, body }).then((r) => r.post),
  save: (token: string, id: string, body: PostInput) => api<{ post: MyPost }>(`/roommates/mine/${id}`, { method: 'PUT', token, body }).then((r) => r.post),
  act: (token: string, id: string, action: RoommateAction) => api<{ post: MyPost }>(`/roommates/mine/${id}/status`, { method: 'POST', token, body: { action } }).then((r) => r.post),

  queue: (token: string, cursor: string | null) => api<Page<QueueItem> & { pending: number }>(`/admin/roommates?${qs({ status: 'pending_review', limit: 20, cursor })}`, { token }),
  review: (token: string, id: string) => api<{ post: MyPost & { authorEmail: string } }>(`/admin/roommates/${id}`, { token }).then((r) => r.post),
  approve: (token: string, id: string) => api<{ ok: true }>(`/admin/roommates/${id}/approve`, { method: 'POST', token }),
  reject: (token: string, id: string, reason: string) => api<{ ok: true }>(`/admin/roommates/${id}/reject`, { method: 'POST', token, body: { reason } }),
};
