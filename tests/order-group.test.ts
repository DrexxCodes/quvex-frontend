import { describe, expect, it } from 'vitest';
import { groupByPurchase } from '@/features/orders/group';
import type { OrderSummary } from '@/features/orders/types';

const o = (id: string, checkoutId: string, total: number): OrderSummary => ({
  id, orderNumber: `QV-${id}`, checkoutId, checkoutNumber: `QV-${checkoutId}`, status: 'paid', storeName: 'S', storeBadge: null, totalKobo: total, shippingFeeKobo: 0, fulfilment: 'delivery', refundedKobo: 0,
  itemCount: 1, firstItem: 'x', firstCover: null, openRefunds: 0, createdAt: '2026-12-11T10:00:00Z',
});

describe('groupByPurchase', () => {
  it('puts every seller order of one purchase under one Order ID, in first-seen order', () => {
    const g = groupByPurchase([o('a', 'c1', 100), o('b', 'c2', 50), o('c', 'c1', 25)]);
    expect(g.map((x) => x.checkoutNumber)).toEqual(['QV-c1', 'QV-c2']);
    expect(g[0]).toMatchObject({ totalKobo: 125 });
    expect(g[0]!.orders.map((x) => x.id)).toEqual(['a', 'c']);
  });
  it('handles an empty list', () => expect(groupByPurchase([])).toEqual([]));
});
