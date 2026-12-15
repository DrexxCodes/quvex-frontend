import { describe, expect, it } from 'vitest';
import { isCheckoutNext, safeNext, withNext } from '../src/features/auth/redirect';

describe('safeNext (open redirect guard)', () => {
  it('allows same-site paths', () => {
    expect(safeNext('/account')).toBe('/account');
    expect(safeNext('/dashboard/orders?x=1')).toBe('/dashboard/orders?x=1');
  });
  it.each(['//evil.com', 'https://evil.com', '/\\evil.com', 'javascript:alert(1)', '', null, undefined])('rejects %s', (v) => {
    expect(safeNext(v as string | null | undefined)).toBe('/');
  });
  it('uses the given fallback', () => expect(safeNext('//x', '/dashboard')).toBe('/dashboard'));
});

describe('withNext and isCheckoutNext', () => {
  it('carries a safe next onto login and signup links', () => {
    expect(withNext('/signup', '/checkout?now=1')).toBe('/signup?next=%2Fcheckout%3Fnow%3D1');
    expect(withNext('/login', '/checkout')).toBe('/login?next=%2Fcheckout');
  });
  it('gives the bare path for a missing or unsafe next', () => {
    expect(withNext('/signup', null)).toBe('/signup');
    expect(withNext('/signup', '//evil.com')).toBe('/signup');
    expect(withNext('/signup', 'https://evil.com')).toBe('/signup');
  });
  it('knows a checkout destination', () => {
    expect(isCheckoutNext('/checkout')).toBe(true);
    expect(isCheckoutNext('/checkout?now=1')).toBe(true);
    expect(isCheckoutNext('/checkout/return')).toBe(false);
    expect(isCheckoutNext('/checkouts')).toBe(false);
    expect(isCheckoutNext(null)).toBe(false);
  });
});
