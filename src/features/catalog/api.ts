import { api } from '@/lib/api';
import type { Category, ProductCardData, ProductPage, SubCategory } from './types';

/** Public reads. On the server these ride Next's data cache for a short time, matching the API's edge cache. */
export const catalogApi = {
  categories: () => api<{ categories: Category[] }>('/catalog/categories', { next: { revalidate: 30 } }).then((r) => r.categories),

  category: (slug: string) => api<{ category: Category }>(`/catalog/categories/${encodeURIComponent(slug)}`, { next: { revalidate: 30 } }).then((r) => r.category),

  /** The 20 newest products. The API keeps them in Redis for 5 minutes; this fetch rides Next's data cache for 30 s on top. */
  recent: () => api<{ items: ProductCardData[] }>('/catalog/recent', { next: { revalidate: 30 } }).then((r) => r.items),

  products: (query: string, init: { signal?: AbortSignal; revalidate?: number } = {}) =>
    api<ProductPage>(`/catalog/products?${query}`, {
      ...(init.signal ? { signal: init.signal } : {}),
      ...(init.revalidate !== undefined ? { next: { revalidate: init.revalidate } } : {}),
    }),
};

export interface CategoryPayload {
  name?: string;
  slug?: string;
  description?: string | null;
  icon?: string | null;
  imageUrl?: string | null;
  isActive?: boolean;
}

const base = '/admin/catalogue';

/** Admin writes. Every call needs the admin's access token. */
export const adminCatalogApi = {
  list: (token: string) => api<{ categories: Category[] }>(`${base}/categories`, { token }).then((r) => r.categories),

  createCategory: (token: string, body: CategoryPayload & { name: string }) =>
    api<{ category: Category }>(`${base}/categories`, { method: 'POST', token, body }).then((r) => r.category),

  updateCategory: (token: string, id: string, body: CategoryPayload) =>
    api<{ category: Category }>(`${base}/categories/${id}`, { method: 'PATCH', token, body }).then((r) => r.category),

  deleteCategory: (token: string, id: string) => api<{ ok: true }>(`${base}/categories/${id}`, { method: 'DELETE', token }),

  reorderCategories: (token: string, ids: string[]) =>
    api<{ categories: Category[] }>(`${base}/categories/order`, { method: 'PUT', token, body: { ids } }).then((r) => r.categories),

  createSubCategory: (token: string, categoryId: string, body: { name: string; slug?: string; isActive?: boolean }) =>
    api<{ subCategory: SubCategory }>(`${base}/categories/${categoryId}/sub-categories`, { method: 'POST', token, body }).then((r) => r.subCategory),

  updateSubCategory: (token: string, id: string, body: { name?: string; slug?: string; isActive?: boolean }) =>
    api<{ subCategory: SubCategory }>(`${base}/sub-categories/${id}`, { method: 'PATCH', token, body }).then((r) => r.subCategory),

  deleteSubCategory: (token: string, id: string) => api<{ ok: true }>(`${base}/sub-categories/${id}`, { method: 'DELETE', token }),

  reorderSubCategories: (token: string, categoryId: string, ids: string[]) =>
    api<{ category: Category }>(`${base}/categories/${categoryId}/sub-categories/order`, { method: 'PUT', token, body: { ids } }).then((r) => r.category),

  recount: (token: string) => api<{ corrected: number }>(`${base}/recount`, { method: 'POST', token }),
};
