import { api } from '@/lib/api';
import type { Access, AdminRefund, OrderDetail, OrderSummary, Page, Refund, SellerAction } from './types';

/** Buyer calls work for an account (Bearer token) and for a guest (order link token in the query). */
const q = (a: Access) => (a.orderToken ? `?token=${encodeURIComponent(a.orderToken)}` : '');
const auth = (a: Access) => (a.token ? { token: a.token } : {});

export const ordersApi = {
  mine: (token: string, cursor?: string | null) => api<Page<OrderSummary>>(`/orders?limit=20${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { token }),
  get: (a: Access, id: string) => api<{ order: OrderDetail }>(`/orders/${id}${q(a)}`, auth(a)).then((r) => r.order),
  track: (a: Access, checkoutId: string) => api<{ orders: OrderDetail[] }>(`/track/${checkoutId}${q(a)}`, auth(a)).then((r) => r.orders),
  confirmReceived: (a: Access, id: string) => api<{ order: OrderDetail }>(`/orders/${id}/confirm-received${q(a)}`, { method: 'POST', ...auth(a) }).then((r) => r.order),
  requestRefund: (a: Access, orderId: string, body: { items: Array<{ orderItemId: string; quantity: number }>; reason: string; photos: string[] }) =>
    api<{ refund: Refund }>(`/orders/${orderId}/refunds${q(a)}`, { method: 'POST', body, ...auth(a) }).then((r) => r.refund),
  escalate: (a: Access, refundId: string, note?: string) => api<{ refund: Refund }>(`/refunds/${refundId}/escalate${q(a)}`, { method: 'POST', body: note ? { note } : {}, ...auth(a) }).then((r) => r.refund),
};

export const sellerOrdersApi = {
  list: (token: string, p: { status?: string; q?: string; fulfilment?: string; cursor?: string | null }, signal?: AbortSignal) => {
    const s = new URLSearchParams({ limit: '20' });
    if (p.status && p.status !== 'all') s.set('status', p.status);
    if (p.q?.trim()) s.set('q', p.q.trim());
    if (p.fulfilment && p.fulfilment !== 'all') s.set('fulfilment', p.fulfilment);
    if (p.cursor) s.set('cursor', p.cursor);
    return api<Page<OrderSummary> & { counts: Record<string, number>; fulfilmentCounts: { pickup: number; delivery: number } }>(`/seller/orders?${s}`, { token, ...(signal ? { signal } : {}) });
  },
  get: (token: string, id: string) => api<{ order: OrderDetail }>(`/seller/orders/${id}`, { token }).then((r) => r.order),
  step: (token: string, id: string, action: SellerAction, trackingNote?: string) =>
    api<{ order: OrderDetail }>(`/seller/orders/${id}/status`, { method: 'POST', token, body: { action, ...(trackingNote ? { trackingNote } : {}) } }).then((r) => r.order),
  decide: (token: string, refundId: string, d: { approve: true; restock: boolean } | { approve: false; reason: string }) =>
    api<{ refund: Refund }>(`/seller/refunds/${refundId}/decision`, { method: 'POST', token, body: d }).then((r) => r.refund),
};

export const adminRefundsApi = {
  list: (token: string, queue: string, cursor?: string | null) => api<Page<AdminRefund>>(`/admin/refunds?queue=${queue}&limit=20${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { token }),
  decide: (token: string, id: string, d: { approve: true; restock: boolean; note?: string } | { approve: false; reason: string }) =>
    api<{ refund: AdminRefund }>(`/admin/refunds/${id}/decision`, { method: 'POST', token, body: d }).then((r) => r.refund),
  lookup: (token: string, number: string) => api<{ order: OrderDetail }>(`/admin/orders/lookup?number=${encodeURIComponent(number)}`, { token }).then((r) => r.order),
  direct: (token: string, orderId: string, body: { reason: string; restock: boolean; items?: Array<{ orderItemId: string; quantity: number }> }) =>
    api<{ refund: AdminRefund }>(`/admin/orders/${orderId}/refund`, { method: 'POST', token, body }).then((r) => r.refund),
};
