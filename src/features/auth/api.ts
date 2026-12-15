import { api } from '@/lib/api';
import type { Business, BusinessKind, Me, Profile } from './types';

export const authApi = {
  me: (token: string) => api<Me>('/auth/me', { token }),

  updateMe: (token: string, body: { fullName?: string; phone?: string | null }) =>
    api<Me>('/auth/me', { method: 'PATCH', token, body }),

  usernameAvailable: (username: string, signal?: AbortSignal) =>
    api<{ available: boolean; reason: string | null }>(`/auth/username-available?username=${encodeURIComponent(username)}`, signal ? { signal } : {}),

  /** Logo, cover and pickup address. `null` clears one (the default cover or a generated logo shows again; no pickup address turns pickup off). */
  updateStore: (token: string, body: { logoUrl?: string | null; bannerUrl?: string | null; pickupAddress?: string | null }) =>
    api<{ business: Business }>('/auth/seller/store', { method: 'PATCH', token, body }),

  onboardSeller: (
    token: string,
    body: { storeName: string; username: string; kind: BusinessKind; bio?: string; contactPhone: string; whatsapp?: string; logoUrl?: string },
  ) => api<{ business: Business }>('/auth/seller/onboard', { method: 'POST', token, body }),
};

export type { Profile };
