import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { ImageOff } from 'lucide-react';
import Image from 'next/image';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { formatDate, formatNaira } from '@/lib/format';
import type { OrderDetail } from '../types';
import { OrderReview } from '@/features/reviews/components/OrderReview';
import { OrderStatusBadge, OrderTracker, RefundStatusBadge } from './OrderStatus';

const when = (iso: string) => formatDate(iso, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** Everything about one order, read only. The caller adds the actions (buyer, seller) around it. */
export function OrderView({ order, viewer }: { order: OrderDetail; viewer: 'buyer' | 'seller' }) {
  return (
    // @container: two columns when this block itself is wide (buyer pages on big screens), one column in the seller side sheet and on phones
    <div className="@container">
    <div className="grid gap-4 @3xl:grid-cols-5 @3xl:items-start">
      <div className="space-y-4 @3xl:col-span-3">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            {viewer === 'buyer' ? <p className="text-sm"><span className="text-muted-foreground">Order ID </span><span className="font-mono font-semibold tracking-wide">{order.checkoutNumber}</span></p> : null}
            <p className={viewer === 'buyer' ? 'font-mono text-xs tracking-wide text-muted-foreground' : 'font-mono text-sm font-semibold tracking-wide'}>{viewer === 'buyer' ? `Seller order ${order.orderNumber}` : order.orderNumber}</p>
            <p className="text-sm text-muted-foreground">{viewer === 'buyer' ? order.storeName : order.contact.name} · {when(order.createdAt)}{viewer === 'buyer' && order.storeBadge ? <VerifiedBadge kind={order.storeBadge} compact className="ml-2" /> : null}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
        <OrderTracker status={order.status} />
        {order.trackingNote ? <p className="rounded-card bg-soft px-3 py-2 text-sm"><span className="font-medium">Delivery note: </span>{order.trackingNote}</p> : null}
        {order.can.refundWindowEndsAt && viewer === 'buyer' && order.can.requestRefund ? <p className="text-xs text-muted-foreground">You can ask for a refund until {formatDate(order.can.refundWindowEndsAt)}.</p> : null}
      </Card>

      <Card className="space-y-1">
        <h3 className="mb-2 font-semibold">Items</h3>
        <ul className="divide-y divide-border/60">
          {order.items.map((i) => (
            <li key={i.id} className="flex gap-3 py-3">
              <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary-soft text-muted-foreground">
                {i.coverUrl ? <Image src={i.coverUrl} alt="" fill sizes="64px" className="object-cover" /> : <ImageOff className="size-5" aria-hidden="true" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-sm font-medium">{i.title}</span>
                {i.selections.length ? <span className="block truncate text-xs text-muted-foreground">{i.selections.map((s) => s.label).join(' · ')}</span> : null}
                <span className="block text-xs text-muted-foreground">{i.quantity} × {formatNaira(i.unitPriceKobo)}{i.refundedQuantity ? ` · ${i.refundedQuantity} refunded` : ''}</span>
              </span>
              <span className="text-sm font-semibold tabular-nums">{formatNaira(i.lineTotalKobo)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1.5 border-t border-border/60 pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Items</dt><dd className="tabular-nums">{formatNaira(order.subtotalKobo)}</dd></div>
          {order.serviceFeeKobo > 0 ? <div className="flex justify-between"><dt className="text-muted-foreground">Service fee</dt><dd className="tabular-nums">{formatNaira(order.serviceFeeKobo)}</dd></div> : null}
          {order.fulfilment === 'pickup' ? <div className="flex justify-between"><dt className="text-muted-foreground">Pickup</dt><dd>Free</dd></div> : order.shippingFeeKobo > 0 ? <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd className="tabular-nums">{formatNaira(order.shippingFeeKobo)}</dd></div> : null}
          <div className="flex justify-between font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatNaira(order.totalKobo)}</dd></div>
          {order.refundedKobo > 0 ? <div className="flex justify-between text-success"><dt>Refunded</dt><dd className="tabular-nums">-{formatNaira(order.refundedKobo)}</dd></div> : null}
          {viewer === 'seller' && order.sellerNetKobo !== undefined ? <div className="flex justify-between border-t border-border/60 pt-1.5"><dt className="text-muted-foreground">You receive</dt><dd className="font-semibold tabular-nums">{formatNaira(order.sellerNetKobo)}</dd></div> : null}
        </dl>
      </Card>
      </div>

      <div className="space-y-4 @3xl:col-span-2">
      {order.review && viewer !== 'buyer' ? <OrderReview review={order.review} viewer={viewer} /> : null}
      {order.delivery ? (
        <Card className="space-y-1 text-sm">
          <h3 className="mb-1 flex items-center gap-2 font-semibold">{viewer === 'seller' ? 'Deliver to' : 'Delivery'}<Badge tone="info">Delivery</Badge></h3>
          <p className="font-medium">{order.contact.name}</p>
          <p>{order.delivery.address}</p>
          <p>{order.delivery.city}, {order.delivery.state}</p>
          {order.delivery.landmark ? <p className="text-muted-foreground">Landmark: {order.delivery.landmark}</p> : null}
          {order.delivery.note ? <p className="text-muted-foreground">Note: {order.delivery.note}</p> : null}
          <p className="pt-1 text-muted-foreground">{order.contact.phone} · {order.contact.email}</p>
        </Card>
      ) : (
        <Card className="space-y-1 text-sm">
          <h3 className="mb-1 flex items-center gap-2 font-semibold">{viewer === 'seller' ? 'Buyer collects' : 'Pick up'}<Badge tone="warning">Pickup</Badge></h3>
          <p className="font-medium">{order.contact.name}</p>
          {viewer === 'seller' ? <p className="text-muted-foreground">The buyer will come to your pickup address{order.pickupAddress ? `: ${order.pickupAddress}` : ''}. No delivery fee was paid.</p> : <p>Collect from: {order.pickupAddress ?? 'the seller'}</p>}
          <p className="pt-1 text-muted-foreground">{order.contact.phone} · {order.contact.email}</p>
        </Card>
      )}

      {order.refunds.length ? (
        <Card className="space-y-3">
          <h3 className="font-semibold">Refunds</h3>
          {order.refunds.map((r) => (
            <div key={r.id} className="space-y-1 rounded-card bg-soft p-3 text-sm">
              <div className="flex items-center justify-between gap-2"><span className="font-semibold tabular-nums">{formatNaira(r.amountKobo)}</span><RefundStatusBadge status={r.status} /></div>
              <p className="text-muted-foreground">{r.items.map((i) => `${i.quantity} × ${i.title}`).join(', ')}</p>
              <p>&ldquo;{r.reason}&rdquo;</p>
              {r.decisionNote ? <p className="text-muted-foreground">{r.decidedRole === 'admin' ? 'Quvex' : 'Seller'}: {r.decisionNote}</p> : null}
              {r.failureReason ? <p className="text-danger">{r.failureReason}</p> : null}
              {r.photos.length ? <ul className="flex gap-2 pt-1">{r.photos.map((u) => <li key={u} className="relative size-14 overflow-hidden rounded-lg bg-muted"><Image src={u} alt="Evidence photo" fill sizes="56px" className="object-cover" /></li>)}</ul> : null}
            </div>
          ))}
        </Card>
      ) : null}

      <Card>
        <h3 className="mb-3 font-semibold">History</h3>
        <ol className="space-y-3 border-l border-border pl-4">
          {[...order.events].reverse().map((e) => (
            <li key={e.id} className="relative text-sm">
              <span className="absolute -left-[1.4rem] top-1.5 size-2 rounded-full bg-primary" aria-hidden="true" />
              <p>{e.message}</p>
              <p className="text-xs text-muted-foreground">{when(e.createdAt)}</p>
            </li>
          ))}
        </ol>
      </Card>
      </div>
    </div>
    </div>
  );
}
