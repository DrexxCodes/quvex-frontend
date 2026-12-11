'use client';

import { useCallback, useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { orderLinkFor } from '@/features/checkout/storage';
import { ordersApi } from '../api';
import { ORDER_PAGE_WIDTH } from '../constants';
import { errorText, useAuthedApi } from '../hooks/use-api';
import type { Access, OrderDetail } from '../types';
import { OrderActions } from './BuyerOrderScreen';
import { OrderView } from './OrderView';

/** /track/[checkoutId]: every order of one purchase. Opens with the signed link (?token=), or from this browser's saved link, or for the signed-in buyer. */
export function TrackScreen({ checkoutId, linkToken }: { checkoutId: string; linkToken: string | null }) {
  const { ready, token, userId } = useAuthedApi();
  const [orders, setOrders] = useState<OrderDetail[] | null>(null);
  const [error, setError] = useState<{ message: string; status: number | null } | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setSaved(orderLinkFor(checkoutId)), 0);
    return () => clearTimeout(t);
  }, [checkoutId]);
  const orderToken = linkToken ?? saved;
  const access: Access = { token, orderToken };

  const load = useCallback(async () => {
    try {
      setOrders(await ordersApi.track({ token, orderToken }, checkoutId));
      setError(null);
    } catch (e) {
      setError({ message: errorText(e), status: (e as { status?: number }).status ?? null });
    }
  }, [checkoutId, token, orderToken]);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [ready, load]);

  return (
    <div className={`${ORDER_PAGE_WIDTH} space-y-6`}>
      <h1 className="text-2xl font-bold tracking-tight">Track your order</h1>
      {error ? (
        <Card className="space-y-2 py-10 text-center" role="alert"><p className="font-medium">{error.status === 404 ? 'We could not open this order' : 'Could not load your order'}</p><p className="text-sm text-muted-foreground">{error.status === 404 ? 'Use the link in your receipt email, or sign in to the account you bought with.' : error.message}</p></Card>
      ) : !orders ? (
        <div className="space-y-3" aria-busy="true"><Skeleton className="h-40 rounded-panel" /><Skeleton className="h-56 rounded-panel" /></div>
      ) : (
        <>
          {orders[0] ? <p className="text-sm"><span className="text-muted-foreground">Order ID </span><span className="font-mono font-semibold">{orders[0].checkoutNumber}</span></p> : null}
          {orders.length > 1 ? <p className="text-sm text-muted-foreground">Your purchase covers {orders.length} sellers, so it ships as {orders.length} separate orders under this one Order ID.</p> : null}
          {orders.map((o) => (
            <section key={o.id} aria-label={`Order ${o.orderNumber}`} className="space-y-3">
              <OrderActions order={o} access={access} userId={userId} onChange={load} />
              <OrderView order={o} viewer="buyer" />
            </section>
          ))}
        </>
      )}
    </div>
  );
}
