/**
 * Variation pricing (PRD 5.4): unit_price = base_price + sum(price_adjustment of each selected value).
 * Same rule as the backend (lib/pricing.ts). All values are integer kobo.
 */
export function unitPriceKobo(baseKobo: number, adjustmentsKobo: readonly number[]): number {
  return adjustmentsKobo.reduce((sum, n) => sum + n, baseKobo);
}

export interface PricedGroup {
  required: boolean;
  values: ReadonlyArray<{ priceAdjustmentKobo: number }>;
}

/** Lowest price (required groups add their cheapest value, optional ones can be skipped) and highest price (dearest value of every group). */
export function priceRangeKobo(baseKobo: number, groups: readonly PricedGroup[]): { min: number; max: number } {
  const min: number[] = [];
  const max: number[] = [];
  for (const g of groups) {
    const adj = g.values.map((v) => v.priceAdjustmentKobo);
    if (!adj.length) continue;
    min.push(g.required ? Math.min(...adj) : 0);
    max.push(Math.max(...adj));
  }
  return { min: unitPriceKobo(baseKobo, min), max: unitPriceKobo(baseKobo, max) };
}
