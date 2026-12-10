import { describe, expect, it } from 'vitest';
import { RANGE_PRESETS } from '../src/features/seller/constants';
import { addDays, clampRange, inclusiveDays, lastDays, matchPreset, thisMonth } from '../src/features/seller/lib/range';
import { percentChange, percentOf } from '../src/features/seller/lib/stats';
import { needsStoreRedirect, parseStoreParam, storePath } from '../src/features/seller/lib/username';

describe('store param', () => {
  it('strips @, decodes %40 and lowercases', () => {
    expect(parseStoreParam('@Ada_Store')).toBe('ada_store');
    expect(parseStoreParam('%40ada_store')).toBe('ada_store');
    expect(parseStoreParam('ada_store')).toBe('ada_store');
  });
  it('rejects text that cannot be a username', () => {
    for (const bad of ['', '@', 'ab', 'a b c', '../x', '%E0%A4%A', 'x'.repeat(31)]) expect(parseStoreParam(bad)).toBeNull();
  });
  it('redirects only the unprefixed form', () => {
    expect(needsStoreRedirect('/seller/ada_store')).toBe('/seller/@ada_store');
    expect(needsStoreRedirect('/seller/ada_store/')).toBe('/seller/@ada_store');
    expect(needsStoreRedirect('/seller/@ada_store')).toBeNull();
    expect(needsStoreRedirect('/seller/a b')).toBeNull();
    expect(needsStoreRedirect('/seller')).toBeNull();
    expect(storePath('x_y')).toBe('/seller/@x_y');
  });
});

describe('ranges', () => {
  it('moves days across month and year ends', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('counts inclusively', () => {
    expect(inclusiveDays('2026-12-01', '2026-12-01')).toBe(1);
    expect(inclusiveDays('2026-11-30', '2026-12-06')).toBe(7);
  });
  it('builds presets ending today and recognises them', () => {
    const r = lastDays(7, '2026-12-06');
    expect(r).toEqual({ from: '2026-11-30', to: '2026-12-06' });
    expect(matchPreset(r, RANGE_PRESETS, '2026-12-06')).toBe('7d');
    expect(matchPreset({ from: '2026-11-01', to: '2026-12-06' }, RANGE_PRESETS, '2026-12-06')).toBeNull();
    expect(thisMonth('2026-12-06')).toEqual({ from: '2026-12-01', to: '2026-12-06' });
  });
  it('clamps future, inverted and oversized ranges', () => {
    expect(clampRange({ from: '2026-12-01', to: '2027-01-01' }, '2026-12-06').to).toBe('2026-12-06');
    expect(clampRange({ from: '2026-12-09', to: '2026-12-06' }, '2026-12-06')).toEqual({ from: '2026-12-06', to: '2026-12-06' });
    expect(inclusiveDays(clampRange({ from: '2020-01-01', to: '2026-12-06' }, '2026-12-06').from, '2026-12-06')).toBe(366);
  });
});

describe('stats', () => {
  it('computes whole percent change and null with no baseline', () => {
    expect(percentChange(150, 100)).toBe(50);
    expect(percentChange(50, 100)).toBe(-50);
    expect(percentChange(10, 0)).toBeNull();
  });
  it('keeps shares within 0 to 100', () => {
    expect(percentOf(1, 4)).toBe(25);
    expect(percentOf(5, 0)).toBe(0);
    expect(percentOf(9, 3)).toBe(100);
  });
});
