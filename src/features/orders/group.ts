import type { OrderSummary } from './types';

export interface PurchaseGroup {
  checkoutId: string;
  /** The Order ID the buyer sees. */
  checkoutNumber: string;
  orders: OrderSummary[];
  totalKobo: number;
  createdAt: string;
}

/**
 * One purchase can hold several orders (one per seller). The buyer's history shows the purchase once, under its Order ID, with the
 * sellers' orders inside it. Groups keep the order they first appear in, so a purchase split across two loaded pages is still one group.
 */
export function groupByPurchase(orders: readonly OrderSummary[]): PurchaseGroup[] {
  const groups = new Map<string, PurchaseGroup>();
  for (const o of orders) {
    const g = groups.get(o.checkoutId);
    if (g) {
      g.orders.push(o);
      g.totalKobo += o.totalKobo;
    } else {
      groups.set(o.checkoutId, { checkoutId: o.checkoutId, checkoutNumber: o.checkoutNumber, orders: [o], totalKobo: o.totalKobo, createdAt: o.createdAt });
    }
  }
  return [...groups.values()];
}
