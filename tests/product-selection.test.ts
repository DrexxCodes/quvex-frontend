import { describe, expect, it } from 'vitest';
import { isBuyable, maxQuantity, missingGroups, selectedValueIds, unitPriceKobo } from '../src/features/product/public/selection';
import type { ProductDetail } from '../src/features/product/public/types';

const product: ProductDetail = {
  id: 'p', title: 'Bag', description: null, priceKobo: 100_000, compareAtPriceKobo: null, condition: 'new', sku: null, tags: [], coverUrl: null, media: [],
  status: 'active', available: 10, lowStock: false, category: null, seller: { username: 's', storeName: 'S', logoUrl: null, kind: 'merchant', badge: null, active: true, joinedAt: '2026-01-01T00:00:00Z', productCount: 1, rating: null },
  groups: [
    { id: 'size', name: 'Size', required: true, values: [{ id: 'm', label: 'M', priceAdjustmentKobo: 0, soldOut: false, available: 4 }, { id: 'xl', label: 'XL', priceAdjustmentKobo: 20_000, soldOut: false, available: null }] },
    { id: 'gift', name: 'Gift wrap', required: false, values: [{ id: 'w', label: 'Wrap', priceAdjustmentKobo: 5_000, soldOut: false, available: 2 }] },
  ],
};

describe('product selection', () => {
  it('unit price is the base plus the chosen adjustments', () => {
    expect(unitPriceKobo(product, {})).toBe(100_000);
    expect(unitPriceKobo(product, { size: 'xl', gift: 'w' })).toBe(125_000);
  });
  it('required groups must be chosen', () => {
    expect(missingGroups(product, {}).map((g) => g.id)).toEqual(['size']);
    expect(missingGroups(product, { size: 'm' })).toEqual([]);
  });
  it('sends the chosen value ids only', () => {
    expect(selectedValueIds(product, { size: 'm' })).toEqual(['m']);
    expect(selectedValueIds(product, { gift: 'w', size: 'xl' })).toEqual(['xl', 'w']);
  });
  it('the most you can pick is the lowest stock among the product and the chosen options', () => {
    expect(maxQuantity(product, {})).toBe(10);
    expect(maxQuantity(product, { size: 'm' })).toBe(4);
    expect(maxQuantity(product, { size: 'xl' })).toBe(10);
    expect(maxQuantity(product, { size: 'm', gift: 'w' })).toBe(2);
    expect(maxQuantity({ ...product, available: null, groups: [] }, {})).toBeNull();
  });
  it('sold out is not buyable', () => {
    expect(isBuyable(product)).toBe(true);
    expect(isBuyable({ ...product, status: 'sold_out' })).toBe(false);
    expect(isBuyable({ ...product, available: 0 })).toBe(false);
  });
});
