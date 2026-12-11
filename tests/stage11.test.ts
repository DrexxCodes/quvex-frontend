import { describe, expect, it } from 'vitest';
import { ADMIN_SECTIONS } from '../src/constants/nav';
import { groupCatalog, sameScopes, scopeForPath, toggleScope } from '../src/features/iam/lib/scopes';
import type { CatalogItem } from '../src/features/iam/types';
import { REF_CODE_RE, cleanRef, referralLink, validRef, weekdayOf } from '../src/features/referrals/lib/ref';
import { signupSchema } from '../src/features/auth/schemas';

const item = (scope: string, group: string, requires: string | null = null): CatalogItem => ({ scope, group, label: scope, description: '', requires });
const catalog = [item('a.view', 'A'), item('a.decide', 'A', 'a.view'), item('b.view', 'B')];

describe('toggling scopes', () => {
  it('an action brings its view along', () => {
    expect(toggleScope(catalog, [], 'a.decide', true)).toEqual(['a.decide', 'a.view']);
  });
  it('turning a view off turns its actions off, and nothing else', () => {
    expect(toggleScope(catalog, ['a.view', 'a.decide', 'b.view'], 'a.view', false)).toEqual(['b.view']);
    expect(toggleScope(catalog, ['a.view', 'a.decide'], 'a.decide', false)).toEqual(['a.view']);
  });
  it('groups by page in catalogue order and compares sets regardless of order', () => {
    expect(groupCatalog(catalog).map((g) => [g.group, g.items.length])).toEqual([['A', 2], ['B', 1]]);
    expect(sameScopes(['x', 'y'], ['y', 'x'])).toBe(true);
    expect(sameScopes(['x'], ['x', 'y'])).toBe(false);
  });
});

describe('which scope a path needs', () => {
  const entries = ADMIN_SECTIONS.flatMap((s) => s.items);
  it('Overview owns only /admin itself', () => {
    expect(scopeForPath('/admin', entries)).toBe('overview.view');
    expect(scopeForPath('/admin/escrow/123', entries)).toBe('escrow.view');
    expect(scopeForPath('/admin/teams', entries)).toBe('team.view');
    expect(scopeForPath('/admin/referrals', entries)).toBe('referrals.view');
  });
  it('every admin menu item names a scope, and no two share an address', () => {
    expect(entries.every((e) => e.scope)).toBe(true);
    expect(new Set(entries.map((e) => e.href)).size).toBe(entries.length);
  });
});

describe('referral codes', () => {
  it('accepts qvx- plus 6 lowercase letters or digits, in any case, and nothing else', () => {
    expect(validRef('  QVX-A93C4D ')).toBe('qvx-a93c4d');
    for (const bad of [null, '', 'qvx-a93c4', 'qvx-a93c4de', 'abc-a93c4d', 'qvx-a93c4!']) expect(validRef(bad)).toBeNull();
    expect(REF_CODE_RE.test('qvx-000000')).toBe(true);
    expect(cleanRef(undefined)).toBe('');
  });
  it('builds the signup link', () => {
    expect(referralLink('https://quvex.app/', 'qvx-a93c4d')).toBe('https://quvex.app/signup?ref=qvx-a93c4d');
  });
  it('names the weekday of a calendar day', () => {
    expect(weekdayOf('2026-12-11')).toBe('Fri');
  });
  it('the signup form accepts an empty or valid code and refuses a bad one', () => {
    const base = { fullName: 'Ada Okafor', email: 'ada@example.com', password: 'abcdefg1' };
    expect(signupSchema.safeParse({ ...base }).success).toBe(true);
    expect(signupSchema.safeParse({ ...base, ref: '' }).success).toBe(true);
    expect(signupSchema.safeParse({ ...base, ref: ' QVX-A93C4D ' })).toMatchObject({ success: true, data: { ref: 'qvx-a93c4d' } });
    expect(signupSchema.safeParse({ ...base, ref: 'hello' }).success).toBe(false);
  });
});
