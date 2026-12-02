import { describe, expect, it } from 'vitest';
import { safeNext } from '../src/features/auth/redirect';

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
