import { api } from '@/lib/api';
import type { AdminQueue, Booking, BookingSummary, BrowseFilters, CheckoutStart, LodgeAction, LodgeCardData, LodgeDetail, LodgeInput, LodgeStatus, Outcome, Page, PayOutcome, ReviewDetail, ReviewItem, SellerLodge, SellerLodgeItem } from './types';
import { nairaToKobo } from '@/lib/format';

const qs = (o: Record<string, string | number | undefined | null>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
  return p.toString();
};

export function browseQuery(f: BrowseFilters, cursor?: string | null): string {
  const min = f.minNaira ? nairaToKobo(f.minNaira) : null;
  const max = f.maxNaira ? nairaToKobo(f.maxNaira) : null;
  return qs({ q: f.q.trim(), roomType: f.roomType, campusId: f.zoneId ? '' : f.campusId, zoneId: f.zoneId, minPrice: min, maxPrice: max, sort: f.sort, limit: 20, cursor });
}

export const lodgeApi = {
  // public
  browse: (f: BrowseFilters, cursor: string | null, signal?: AbortSignal) => api<Page<LodgeCardData>>(`/catalog/lodges?${browseQuery(f, cursor)}`, { ...(signal ? { signal } : {}) }),
  detail: (slug: string, token?: string | null) => api<{ lodge: LodgeDetail }>(`/catalog/lodges/${slug}`, { token, cache: 'no-store' }).then((r) => r.lodge),

  contact: (token: string, id: string) => api<{ phone: string; whatsapp: string | null; message: string }>(`/catalog/lodges/${id}/contact`, { method: 'POST', token, body: { agree: true } }),

  // student
  checkout: (token: string, body: { lodgeId: string; contactName: string; contactPhone: string; idempotencyKey: string }) =>
    api<CheckoutStart>('/lodges/checkout', { method: 'POST', token, body: { ...body, acceptTerms: true } }),
  verify: (token: string, reference: string) => api<PayOutcome>('/lodges/checkout/verify', { method: 'POST', token, body: { reference } }),
  myBookings: (token: string, cursor: string | null) => api<Page<BookingSummary>>(`/escrows?${qs({ limit: 20, cursor })}`, { token }),
  booking: (token: string, id: string) => api<{ booking: Booking }>(`/escrows/${id}`, { token }).then((r) => r.booking),
  confirm: (token: string, id: string) => api<{ booking: Booking }>(`/escrows/${id}/confirm`, { method: 'POST', token }).then((r) => r.booking),
  dispute: (token: string, id: string, body: { reason: string; photos: string[] }) => api<{ booking: Booking }>(`/escrows/${id}/dispute`, { method: 'POST', token, body }).then((r) => r.booking),
  note: (token: string, id: string, body: { body: string; photos: string[] }) => api<{ booking: Booking }>(`/escrows/${id}/dispute/notes`, { method: 'POST', token, body }).then((r) => r.booking),
  withdraw: (token: string, id: string) => api<{ booking: Booking }>(`/escrows/${id}/dispute/withdraw`, { method: 'POST', token }).then((r) => r.booking),

  // agent
  mine: (token: string, status: LodgeStatus | 'all', q: string, cursor: string | null) =>
    api<Page<SellerLodgeItem> & { counts: Record<string, number> }>(`/seller/lodges?${qs({ status: status === 'all' ? '' : status, q: q.trim(), limit: 20, cursor })}`, { token }),
  get: (token: string, id: string) => api<{ lodge: SellerLodge }>(`/seller/lodges/${id}`, { token }).then((r) => r.lodge),
  create: (token: string, body: LodgeInput) => api<{ lodge: SellerLodge }>('/seller/lodges', { method: 'POST', token, body }).then((r) => r.lodge),
  save: (token: string, id: string, body: LodgeInput) => api<{ lodge: SellerLodge }>(`/seller/lodges/${id}`, { method: 'PUT', token, body }).then((r) => r.lodge),
  remove: (token: string, id: string) => api<{ ok: true }>(`/seller/lodges/${id}`, { method: 'DELETE', token }),
  setStatus: (token: string, id: string, action: LodgeAction) => api<{ lodge: SellerLodge }>(`/seller/lodges/${id}/status`, { method: 'POST', token, body: { action } }).then((r) => r.lodge),
  sellerBookings: (token: string, status: string, cursor: string | null) =>
    api<Page<BookingSummary> & { counts: Record<string, number> }>(`/seller/escrows?${qs({ status: status === 'all' ? '' : status, limit: 20, cursor })}`, { token }),

  // admin
  adminBookings: (token: string, queue: AdminQueue, q: string, cursor: string | null) =>
    api<Page<BookingSummary> & { counts: Record<string, number> }>(`/admin/escrows?${qs({ queue, q: q.trim(), limit: 20, cursor })}`, { token }),
  resolve: (token: string, id: string, body: { outcome: Outcome; refundKobo?: number; note: string }) => api<{ booking: Booking }>(`/admin/escrows/${id}/resolve`, { method: 'POST', token, body }).then((r) => r.booking),
  retryRefund: (token: string, id: string) => api<{ booking: Booking }>(`/admin/escrows/${id}/retry-refund`, { method: 'POST', token }).then((r) => r.booking),
  queue: (token: string, cursor: string | null) => api<Page<ReviewItem> & { total: number }>(`/admin/approvals/lodges?${qs({ limit: 20, cursor })}`, { token }),
  review: (token: string, id: string) => api<ReviewDetail>(`/admin/approvals/lodges/${id}`, { token }),
  approve: (token: string, id: string) => api<{ ok: true; status: string }>(`/admin/approvals/lodges/${id}/approve`, { method: 'POST', token }),
  reject: (token: string, id: string, reason: string) => api<{ ok: true; status: string }>(`/admin/approvals/lodges/${id}/reject`, { method: 'POST', token, body: { reason } }),
};
