import { describe, expect, it } from 'vitest';
import { buildUpdates, isLow, lineKey, linesOf, parseQuantity } from '../src/features/inventory/lib/lines';
import type { InventoryItem } from '../src/features/inventory/types';

const item = (over: Partial<InventoryItem> = {}): InventoryItem => ({
  id: 'p1', title: 'Shirt', coverUrl: null, sku: null, status: 'active', trackQuantity: true, stockQuantity: 10, lowStockThreshold: 3, held: 1, low: false,
  variants: [{ id: 'v1', group: 'Size', label: 'M', quantity: 4, held: 0 }, { id: 'v2', group: 'Size', label: 'L', quantity: null, held: 0 }], ...over,
});

describe('inventory lines', () => {
  it('lists own stock and only counted options', () => {
    expect(linesOf(item()).map((l) => l.key)).toEqual([lineKey('p1', null), lineKey('p1', 'v1')]);
  });
  it('has no lines when tracking is off', () => expect(linesOf(item({ trackQuantity: false }))).toEqual([]));
  it('parses whole counts only', () => {
    expect(parseQuantity(' 12 ')).toBe(12);
    expect(parseQuantity('0')).toBe(0);
    for (const bad of ['', '-1', '1.5', '1e3', 'abc', '1000001']) expect(parseQuantity(bad)).toBeNull();
  });
  it('sends only changed, valid lines and reports invalid ones', () => {
    const lines = linesOf(item());
    const r = buildUpdates(lines, { [lines[0]!.key]: '10', [lines[1]!.key]: '9' }, ' New delivery ');
    expect(r.updates).toEqual([{ productId: 'p1', variationValueId: 'v1', quantity: 9, note: 'New delivery' }]);
    const bad = buildUpdates(lines, { [lines[0]!.key]: 'x', [lines[1]!.key]: '' });
    expect(bad.updates).toEqual([]);
    expect(bad.invalid).toEqual([lines[0]!.key]);
  });
  it('flags low at or below the threshold', () => {
    expect(isLow({ current: 3, threshold: 3 })).toBe(true);
    expect(isLow({ current: 4, threshold: 3 })).toBe(false);
    expect(isLow({ current: 0, threshold: null })).toBe(false);
  });
});
