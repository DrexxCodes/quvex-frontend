'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { ordersApi } from '../api';
import { ORDER_PAGE_WIDTH } from '../constants';
import { errorText, useAuthedApi } from '../hooks/use-api';
import { useBuyerOrder } from '../hooks/use-order';
import type { Access, OrderDetail } from '../types';
import { OrderView } from './OrderView';
import { RefundSheet } from './RefundSheet';
import { OrderReview } from '@/features/reviews/components/OrderReview';
import { ReviewPrompt } from '@/features/reviews/components/ReviewPrompt';

/** The order actions that belong to the buyer: confirm receipt, ask for a refund, escalate. Works signed in or with the order link token. */
export function OrderActions({ order, access, userId, onChange }: { order: OrderDetail; access: Access; userId: string | null; onChange: () => Promise<void> | void }) {
  const [refundOpen, setRefundOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const escalatable = order.refunds.filter((r) => r.can.escalate);

  async function act(key: string, fn: () => Promise<unknown>, done: string) {
    setBusy(key);
    setError(null);
    try {
      await fn();
      await onChange();
      setNote(done);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }

  const target = { kind: 'order', id: order.id } as const;
  const rate = order.can.review
    ? <ReviewPrompt target={target} who={order.storeName} access={access} onDone={async () => { await onChange(); setNote('Thanks for your review!'); }} />
    : order.review ? <OrderReview review={order.review} viewer="buyer" edit={{ target, access, onChanged: async () => { await onChange(); setNote('Your review was updated.'); } }} /> : null;
  if (!order.can.confirmReceived && !order.can.requestRefund && !escalatable.length && !note && !error) return rate;
  return (
    <>
    <Card className="space-y-3">
      {note ? <p role="status" className="rounded-card bg-success-soft px-3 py-2 text-sm text-success">{note}</p> : null}
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
      {order.can.confirmReceived ? (
        <div className="space-y-1.5">
          <Button className="w-full" loading={busy === 'confirm'} onClick={() => void act('confirm', () => ordersApi.confirmReceived(access, order.id), 'Thanks for confirming!')}>I received my order</Button>
          <p className="text-center text-xs text-muted-foreground">Only confirm when everything is in your hands.</p>
        </div>
      ) : null}
      {order.can.requestRefund ? <Button variant="outline" className="w-full" onClick={() => setRefundOpen(true)}>Ask for a refund</Button> : null}
      {escalatable.map((r) => (
        <div key={r.id} className="space-y-1.5 rounded-card bg-soft p-3">
          <p className="text-sm">{r.status === 'rejected' ? 'The seller declined your request.' : 'The seller has not answered in time.'} You can ask Quvex to look at it.</p>
          <Button variant="soft" size="sm" loading={busy === r.id} onClick={() => void act(r.id, () => ordersApi.escalate(access, r.id), 'Sent to Quvex. We will review it.')}>Take it to Quvex</Button>
        </div>
      ))}
      <RefundSheet
        order={order}
        access={access}
        userId={userId}
        open={refundOpen}
        onClose={() => setRefundOpen(false)}
        onDone={async () => {
          setRefundOpen(false);
          await onChange();
          setNote('Refund requested. The seller has been told and will answer soon.');
        }}
      />
    </Card>
    {rate}
    </>
  );
}

/** /orders/[id]: one order of the signed-in buyer. */
export function BuyerOrderScreen({ id, orderToken }: { id: string; orderToken?: string | null }) {
  const { ready, token, userId } = useAuthedApi();
  const access: Access = { token, orderToken: orderToken ?? null };
  const { order, error, reload } = useBuyerOrder(id, access, ready && Boolean(token || orderToken));

  return (
    <div className={`${ORDER_PAGE_WIDTH} space-y-4`}>
      <Link href={token ? '/orders' : '/'} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="size-4" aria-hidden="true" />{token ? 'My orders' : 'Home'}</Link>
      {ready && !token && !orderToken ? (
        <Card className="space-y-2 py-10 text-center"><p className="font-medium">Sign in to see this order</p><Link href={`/login?next=/orders/${id}`} className="font-semibold text-primary underline">Sign in</Link></Card>
      ) : error ? (
        <Card className="space-y-2 py-10 text-center" role="alert"><p className="font-medium">{error.status === 404 ? 'We could not find that order' : 'Could not load this order'}</p><p className="text-sm text-muted-foreground">{error.status === 404 ? 'It may belong to another account. Open it from the link in your receipt email.' : error.message}</p></Card>
      ) : !order ? (
        <div className="space-y-3" aria-busy="true"><Skeleton className="h-40 rounded-panel" /><Skeleton className="h-56 rounded-panel" /></div>
      ) : (
        <>
          <OrderActions order={order} access={access} userId={userId} onChange={reload} />
          <OrderView order={order} viewer="buyer" />
        </>
      )}
    </div>
  );
}
