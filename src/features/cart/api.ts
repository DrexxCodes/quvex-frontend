import { api } from '@/lib/api';
import type { CartLine, Quote } from './types';

export const cartApi = {
  /** Open to guests. The server prices the lines; nothing price-like is ever sent. */
  quote: (items: CartLine[], signal?: AbortSignal) => api<{ quote: Quote }>('/cart/quote', { method: 'POST', body: { items }, ...(signal ? { signal } : {}) }).then((r) => r.quote),
  get: (token: string) => api<{ items: CartLine[] }>('/cart', { token }).then((r) => r.items),
  replace: (token: string, items: CartLine[]) => api<{ items: CartLine[] }>('/cart', { method: 'PUT', token, body: { items } }).then((r) => r.items),
  merge: (token: string, items: CartLine[]) => api<{ items: CartLine[] }>('/cart/merge', { method: 'POST', token, body: { items } }).then((r) => r.items),
};
