import 'server-only';
import { cache } from 'react';
import { ApiError } from '@/lib/api';
import type { ProductPage } from '@/features/catalog';
import { STORE_PAGE_SIZE } from './constants';
import { sellerPublicApi } from './api';
import type { SellerProfile } from './types';

export type StoreLoad = { status: 'ok'; seller: SellerProfile } | { status: 'missing' } | { status: 'failed' };

/** Never throws: an unreachable API is a friendly page, an unknown or banned store is a 404. */
export const loadStore = cache(async (username: string): Promise<StoreLoad> => {
  try {
    return { status: 'ok', seller: await sellerPublicApi.profile(username) };
  } catch (e) {
    return e instanceof ApiError && (e.status === 404 || e.status === 400) ? { status: 'missing' } : { status: 'failed' };
  }
});

export const storeQuery = (sort: string, q: string): string => {
  const p = new URLSearchParams({ sort, limit: String(STORE_PAGE_SIZE) });
  if (q) p.set('q', q);
  return p.toString();
};

/** First 20 products for the server render. Null lets the browser retry on its own. */
export async function loadStoreFirstPage(username: string, sort: string, q: string): Promise<ProductPage | null> {
  try {
    return await sellerPublicApi.products(username, storeQuery(sort, q), { revalidate: 15 });
  } catch {
    return null;
  }
}
