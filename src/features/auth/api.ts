import { api } from '@/lib/api';
import type { Business, BusinessKind, Me, Profile } from './types';

export const authApi = {
  me: (token: string) => api<Me>('/auth/me', { token }),

  updateMe: (token: string, body: { fullName?: string; phone?: string | null }) =>
    api<Me>('/auth/me', { method: 'PATCH', token, body }),

  usernameAvailable: (username: string, signal?: AbortSignal) =>
    api<{ available: boolean; reason: string | null }>(`/auth/username-available?username=${encodeURIComponent(username)}`, signal ? { signal } : {}),

  onboardSeller: (
    token: string,
    body: { storeName: string; username: string; kind: BusinessKind; bio?: string; contactPhone: string; whatsapp?: string; logoUrl?: string },
  ) => api<{ business: Business }>('/auth/seller/onboard', { method: 'POST', token, body }),
};

export type { Profile };
