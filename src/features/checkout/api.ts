import { api } from '@/lib/api';
import type { CartLine } from '@/features/cart';
import type { CheckoutStart, VerifyResult } from './types';

export const checkoutApi = {
  /** Signed in only: the server answers 401 without a token. The key makes a double tap safe. */
  start: (body: { idempotencyKey: string; items: CartLine[]; contact: { name: string; email: string; phone: string }; fulfilment: 'delivery' | 'pickup'; delivery?: Record<string, string> }, token: string) =>
    api<CheckoutStart>('/checkout', { method: 'POST', body, token }),
  verify: (reference: string) => api<VerifyResult>('/checkout/verify', { method: 'POST', body: { reference } }),
};
