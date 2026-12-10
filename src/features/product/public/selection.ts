import type { ProductDetail, Selection } from './types';

/** unit price = base + the adjustments of the chosen options (PRD 5.4). The server recomputes it, this is only for the live price on screen. */
export function unitPriceKobo(p: ProductDetail, sel: Selection): number {
  let price = p.priceKobo;
  for (const g of p.groups) {
    const v = g.values.find((x) => x.id === sel[g.id]);
    if (v) price += v.priceAdjustmentKobo;
  }
  return price;
}

/** Required groups the shopper has not chosen yet. */
export const missingGroups = (p: ProductDetail, sel: Selection) => p.groups.filter((g) => g.required && !sel[g.id]);

/** The value ids to send, in group order, only for groups that have a choice. */
export const selectedValueIds = (p: ProductDetail, sel: Selection): string[] => p.groups.flatMap((g) => (sel[g.id] ? [sel[g.id]!] : []));

/**
 * Most units the shopper can pick: the product's own stock and the chosen options' stock both apply ("together with"). null = no limit.
 * An option that is not tracked (available null) does not limit.
 */
export function maxQuantity(p: ProductDetail, sel: Selection): number | null {
  const caps: number[] = [];
  if (p.available !== null) caps.push(p.available);
  for (const g of p.groups) {
    const v = g.values.find((x) => x.id === sel[g.id]);
    if (v && v.available !== null) caps.push(v.available);
  }
  return caps.length ? Math.max(0, Math.min(...caps)) : null;
}

/** A product is buyable now unless it is sold out or a tracked product has nothing left. */
export const isBuyable = (p: ProductDetail): boolean => p.status === 'active' && p.available !== 0;
