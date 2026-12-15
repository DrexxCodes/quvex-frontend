import type { BusinessKind, Role } from './types';

/** Where each role lands after signing in. */
export const HOME_FOR_ROLE: Record<Role, string> = { user: '/', seller: '/dashboard', admin: '/admin' };

/** Path prefixes that need a session. */
export const PROTECTED_PREFIXES = ['/account', '/orders', '/chat', '/dashboard', '/admin'] as const;

/**
 * Exact paths that need a session. `/checkout` has no guest mode: guests can browse and fill a basket, but paying needs an account.
 * Exact on purpose: `/checkout/return` (Paystack's callback) must stay reachable.
 */
export const AUTH_ONLY_PATHS = ['/checkout'] as const;

/** Pages a signed-in person has no reason to see. /reset-password is deliberately not here (it needs the recovery session). */
export const GUEST_ONLY_PATHS = ['/login', '/signup', '/forgot-password'] as const;

export const BUSINESS_KINDS: { value: BusinessKind; label: string; hint: string }[] = [
  { value: 'merchant', label: 'Merchant', hint: 'Shops and brands selling products' },
  { value: 'student', label: 'Student seller', hint: 'Selling as a student on campus' },
  { value: 'lodge_agent', label: 'Lodge agent', hint: 'Listing hostels and lodges' },
];
