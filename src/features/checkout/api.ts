import { api } from '@/lib/api';
import type { CartLine } from '@/features/cart';
import type { CheckoutStart, VerifyResult } from './types';

export const checkoutApi = {
  /** Guests pass no token. The key makes a double tap safe. */
  start: (body: { idempotencyKey: string; items: CartLine[]; contact: { name: string; email: string; phone: string }; delivery: Record<string, string> }, token?: string | null) =>
    api<CheckoutStart>('/checkout', { method: 'POST', body, ...(token ? { token } : {}) }),
  verify: (reference: string) => api<VerifyResult>('/checkout/verify', { method: 'POST', body: { reference } }),
};
