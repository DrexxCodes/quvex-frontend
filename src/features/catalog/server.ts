import 'server-only';
import { cache } from 'react';
import { ApiError } from '@/lib/api';
import { catalogApi } from './api';
import { toApiQuery } from './filters';
import type { BrowseFilters, Category, ProductCardData, ProductPage } from './types';

/** Server-side loaders for catalogue pages. They never throw: an unreachable API becomes a friendly state, not a crashed page. */

export const loadCategories = cache(async (): Promise<Category[] | null> => {
  try {
    return await catalogApi.categories();
  } catch {
    return null;
  }
});

/** The home page's "Recently added" list. Null (API down) hides the section instead of breaking the page. */
export const loadRecentProducts = cache(async (): Promise<ProductCardData[] | null> => {
  try {
    return await catalogApi.recent();
  } catch {
    return null;
  }
});

export type CategoryLoad = { status: 'ok'; category: Category } | { status: 'missing' } | { status: 'failed' };

export const loadCategory = cache(async (slug: string): Promise<CategoryLoad> => {
  try {
    return { status: 'ok', category: await catalogApi.category(slug) };
  } catch (e) {
    return e instanceof ApiError && e.status === 404 ? { status: 'missing' } : { status: 'failed' };
  }
});

/** First page of results for the server render. Null lets the browser retry on its own. */
export async function loadFirstPage(filters: BrowseFilters, categorySlug: string | null): Promise<ProductPage | null> {
  try {
    return await catalogApi.products(toApiQuery(filters, categorySlug), { revalidate: 15 });
  } catch {
    return null;
  }
}
