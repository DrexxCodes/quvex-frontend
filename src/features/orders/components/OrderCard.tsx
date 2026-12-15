import { Badge } from '@/components/ui/Badge';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { ImageOff } from 'lucide-react';
import Image from 'next/image';
import { formatDate, formatNaira, plural } from '@/lib/format';
import type { OrderSummary } from '../types';
import { OrderStatusBadge } from './OrderStatus';

/** One row of an order list. Seller rows also show the buyer. */
export function OrderRow({ order, onOpen, seller = false }: { order: OrderSummary; onOpen: () => void; seller?: boolean }) {
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-center gap-3 rounded-card px-2 py-3 text-left transition-colors hover:bg-muted/60">
      <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary-soft text-muted-foreground">
        {order.firstCover ? <Image src={order.firstCover} alt="" fill sizes="56px" className="object-cover" /> : <ImageOff className="size-5" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2"><span className="font-mono text-xs font-semibold">{order.orderNumber}</span><OrderStatusBadge status={order.status} />{order.fulfilment === 'pickup' ? <Badge tone="warning">Pickup</Badge> : seller ? <Badge tone="info">{order.shippingFeeKobo > 0 ? 'Delivery paid' : 'Delivery'}</Badge> : null}</span>
        <span className="block truncate text-sm">{order.firstItem ?? 'Order'}{order.itemCount > 1 ? ` + ${order.itemCount - 1} more` : ''}</span>
        <span className="block truncate text-xs text-muted-foreground">{seller ? `${order.contactName ?? ''} · ` : `${order.storeName} · `}{plural(order.itemCount, 'item')} · {formatDate(order.createdAt)}{!seller && order.storeBadge ? <VerifiedBadge kind={order.storeBadge} compact className="ml-2 align-middle" /> : null}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        <span className="font-semibold tabular-nums">{formatNaira(order.totalKobo)}</span>
        {order.openRefunds > 0 ? <span className="text-xs font-medium text-warning">Refund open</span> : null}
      </span>
    </button>
  );
}
