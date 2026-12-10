import { api } from '@/lib/api';
import type { ProductPage } from '@/features/catalog';
import type { Overview, SellerProfile } from './types';

/** Public storefront reads. On the server these ride Next's data cache for a few seconds, matching the API's edge cache. */
export const sellerPublicApi = {
  profile: (username: string) => api<{ seller: SellerProfile }>(`/catalog/sellers/${encodeURIComponent(username)}`, { next: { revalidate: 15 } }).then((r) => r.seller),

  products: (username: string, query: string, init: { signal?: AbortSignal; revalidate?: number } = {}) =>
    api<ProductPage>(`/catalog/sellers/${encodeURIComponent(username)}/products?${query}`, {
      ...(init.signal ? { signal: init.signal } : {}),
      ...(init.revalidate !== undefined ? { next: { revalidate: init.revalidate } } : {}),
    }),
};

export const sellerAnalyticsApi = {
  overview: (token: string, range: { from: string; to: string }, signal?: AbortSignal) =>
    api<Overview>(`/seller/analytics/overview?from=${range.from}&to=${range.to}`, { token, ...(signal ? { signal } : {}) }),
};
