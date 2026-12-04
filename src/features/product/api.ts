import { api } from '@/lib/api';
import type { PaymentCheck, ProductListPage, ProductPayload, SellerProduct, StatusAction, UploadCheckout } from './types';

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
  /** Opens (or reuses) the one-time upload fee checkout. Redirect the seller to `authorizationUrl`. */
  startUploadPayment: (token: string, id: string) => api<UploadCheckout>(`${base}/${id}/upload-payment`, { method: 'POST', token }),
  /** Asks the server to confirm the payment with Paystack. Safe to call repeatedly. */
  verifyUploadPayment: (token: string, id: string, reference: string) => api<PaymentCheck>(`${base}/${id}/upload-payment/verify`, { method: 'POST', token, body: { reference } }),
};
