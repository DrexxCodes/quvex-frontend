import { describe, expect, it } from 'vitest';
import { priceRangeKobo, unitPriceKobo } from '@/features/product/pricing';

describe('variation pricing', () => {
  it('adds selected adjustments to the base (PRD example: 5,000 + XL 1,000 = 6,000)', () => {
    expect(unitPriceKobo(500_000, [100_000])).toBe(600_000);
  });
  it('is the base when nothing is selected', () => expect(unitPriceKobo(500_000, [])).toBe(500_000));
  it('sums several groups', () => expect(unitPriceKobo(500_000, [100_000, 25_050])).toBe(625_050));

  it('range: required groups add their cheapest value, optional ones can be skipped', () => {
    const groups = [
      { required: true, values: [{ priceAdjustmentKobo: 0 }, { priceAdjustmentKobo: 100_000 }] },
      { required: false, values: [{ priceAdjustmentKobo: 50_000 }] },
    ];
    expect(priceRangeKobo(500_000, groups)).toEqual({ min: 500_000, max: 650_000 });
  });
  it('range with required group whose cheapest value costs extra', () => {
    expect(priceRangeKobo(500_000, [{ required: true, values: [{ priceAdjustmentKobo: 20_000 }, { priceAdjustmentKobo: 90_000 }] }])).toEqual({ min: 520_000, max: 590_000 });
  });
  it('ignores empty groups', () => expect(priceRangeKobo(100, [{ required: true, values: [] }])).toEqual({ min: 100, max: 100 }));
});
