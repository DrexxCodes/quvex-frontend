import { api } from '@/lib/api';
import type { Access, Page } from '@/features/orders/types';
import type { AdminReview, OrderReviewData, Review, ReviewPage, ReviewTarget, SellerRating } from './types';

const where = (t: ReviewTarget, a: Access) => (t.kind === 'order' ? `/orders/${t.id}/review${a.orderToken ? `?token=${encodeURIComponent(a.orderToken)}` : ''}` : `/escrows/${t.id}/review`);
const auth = (a: Access) => (a.token ? { token: a.token } : {});

export const reviewsApi = {
  /** The buyer rates the seller (order) or the agent (lodge booking). Signed in, or with the order link token. */
  submit: (a: Access, t: ReviewTarget, body: { rating: number; body?: string }) =>
    api<{ review: Review; rating: SellerRating }>(where(t, a), { method: 'POST', body, ...auth(a) }),
  /** The buyer changes their review while the admin's edit window is open. */
  edit: (a: Access, t: ReviewTarget, body: { rating: number; body?: string }) =>
    api<{ review: OrderReviewData; rating: { average: number | null; count: number } }>(where(t, a), { method: 'PATCH', body, ...auth(a) }),
};

export const reviewsPublicApi = {
  list: (username: string, query: string, init: { signal?: AbortSignal; revalidate?: number } = {}) =>
    api<ReviewPage>(`/catalog/sellers/${encodeURIComponent(username)}/reviews?${query}`, {
      ...(init.signal ? { signal: init.signal } : {}),
      ...(init.revalidate !== undefined ? { next: { revalidate: init.revalidate } } : {}),
    }),
};

export const reviewsAdminApi = {
  /** Every review of a store, removed ones too. */
  list: (token: string, businessId: string, cursor: string | null) =>
    api<Page<AdminReview> & { summary: SellerRating | null }>(`/admin/businesses/${businessId}/reviews?limit=10${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { token }),
  /** Take a review down. The reviewer is told the reason. */
  remove: (token: string, reviewId: string, reason: string) =>
    api<{ rating: { average: number | null; count: number } }>(`/admin/reviews/${reviewId}/remove`, { method: 'POST', token, body: { reason } }),
};
