import { api } from '@/lib/api';
import type { ProductListPage, ProductPayload, SellerProduct, StatusAction } from './types';

const base = '/seller/products';

/** Seller product calls. Every one needs the seller's access token. */
export const productApi = {
  list: (token: string, query: string, signal?: AbortSignal) => api<ProductListPage>(`${base}?${query}`, { token, ...(signal ? { signal } : {}) }),
  get: (token: string, id: string) => api<{ product: SellerProduct }>(`${base}/${id}`, { token }).then((r) => r.product),
  create: (token: string, body: ProductPayload) => api<{ product: SellerProduct }>(base, { method: 'POST', token, body }).then((r) => r.product),
  update: (token: string, id: string, body: ProductPayload) => api<{ product: SellerProduct }>(`${base}/${id}`, { method: 'PUT', token, body }).then((r) => r.product),
  remove: (token: string, id: string) => api<{ ok: true }>(`${base}/${id}`, { method: 'DELETE', token }),
  status: (token: string, id: string, action: StatusAction) => api<{ product: SellerProduct }>(`${base}/${id}/status`, { method: 'POST', token, body: { action } }).then((r) => r.product),
  duplicate: (token: string, id: string) => api<{ product: SellerProduct }>(`${base}/${id}/duplicate`, { method: 'POST', token }).then((r) => r.product),
};
