'use client';

import { AlertCircle, ImageOff, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Avatar } from '@/components/avatars';
import { formatNaira } from '@/lib/format';
import { useCart } from '../CartProvider';
import type { Quote, QuoteLine } from '../types';
import { QuantityStepper } from './QuantityStepper';

function LineRow({ line, readOnly }: { line: QuoteLine; readOnly: boolean }) {
  const { setQuantity, remove } = useCart();
  const blocked = line.issues.length > 0;
  return (
    <li className="flex gap-3 py-3">
      <Link href={`/product/${line.productId}`} className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary-soft text-muted-foreground">
        {line.coverUrl ? <Image src={line.coverUrl} alt="" fill sizes="80px" className={blocked ? 'object-cover opacity-60' : 'object-cover'} /> : <ImageOff className="size-5" aria-hidden="true" />}
      </Link>
      <div className="min-w-0 flex-1 space-y-1.5">
        <Link href={`/product/${line.productId}`} className="line-clamp-2 text-sm font-medium leading-snug">{line.title}</Link>
        {line.selections.length ? <p className="truncate text-xs text-muted-foreground">{line.selections.map((s) => s.label).join(' · ')}</p> : null}
        {line.issues.map((i) => (
          <p key={i.code} role="alert" className="flex items-start gap-1.5 text-xs text-danger"><AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" />{i.message}</p>
        ))}
        <div className="flex items-center justify-between gap-2 pt-1">
          {readOnly ? <p className="text-sm text-muted-foreground">Qty {line.quantity}</p> : <QuantityStepper value={line.quantity} max={line.maxQuantity} onChange={(n) => setQuantity(line.key, n)} onRemove={() => remove(line.key)} label={`Quantity of ${line.title}`} />}
          <div className="text-right">
            <p className="text-sm font-semibold tabular-nums">{formatNaira(line.lineTotalKobo)}</p>
            {line.quantity > 1 ? <p className="text-xs text-muted-foreground tabular-nums">{formatNaira(line.unitPriceKobo)} each</p> : null}
          </div>
          {readOnly ? null : (
            <button type="button" aria-label={`Remove ${line.title}`} onClick={() => remove(line.key)} className="tap grid size-10 place-items-center rounded-full text-muted-foreground hover:bg-danger-soft hover:text-danger">
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

/** The cart grouped by seller. Shared by the cart page, the sheet and checkout. `readOnly` is for Buy now, which is not the basket and is changed on the product page. */
export function CartLines({ quote, readOnly = false }: { quote: Quote; readOnly?: boolean }) {
  return (
    <div className="space-y-4">
      {quote.groups.map((g) => (
        <section key={g.seller.businessId} aria-label={`Items from ${g.seller.storeName}`} className="rounded-panel border border-border/60 bg-card p-4 shadow-card">
          <header className="flex items-center gap-2">
            <Avatar seed={g.seller.username} kind="seller" src={g.seller.logoUrl} size={24} />
            <span className="truncate text-sm font-semibold">{g.seller.storeName}</span>
          </header>
          <ul className="divide-y divide-border/60">{g.lines.map((l) => <LineRow key={l.key} line={l} readOnly={readOnly} />)}</ul>
          <footer className="flex items-center justify-between border-t border-border/60 pt-3 text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-semibold tabular-nums">{formatNaira(g.subtotalKobo)}</span>
          </footer>
        </section>
      ))}
    </div>
  );
}

/** Legacy baskets could mix sellers. Now a basket is one store, so this lets the buyer keep just one of them. */
export function MixedCartNotice({ quote }: { quote: Quote }) {
  const { replaceAll } = useCart();
  if (quote.groups.length < 2) return null;
  return (
    <div role="alert" className="space-y-3 rounded-card bg-warning-soft px-4 py-3 text-sm text-warning">
      <p>A basket can hold items from one store only. Pick the store you want to buy from now.</p>
      <div className="flex flex-wrap gap-2">
        {quote.groups.map((g) => (
          <button
            key={g.seller.businessId}
            type="button"
            onClick={() => replaceAll(g.lines.map((l) => ({ productId: l.productId, quantity: l.quantity, valueIds: l.selections.map((s) => s.valueId) })), g.seller.username)}
            className="tap rounded-full border border-warning/40 bg-background px-4 text-sm font-medium text-foreground hover:bg-muted"
          >
            Keep only {g.seller.storeName}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Totals block: goods, service fee (only when a seller passes the platform fee on), then delivery when the buyer chose it
 * (free pickup shows as Free), total. `delivery` is only given at checkout, where delivery or pickup is decided.
 */
export function QuoteTotals({ quote, delivery }: { quote: Quote; delivery?: { label: string; kobo: number } }) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between"><dt className="text-muted-foreground">Items ({quote.itemCount})</dt><dd className="tabular-nums">{formatNaira(quote.subtotalKobo)}</dd></div>
      {quote.serviceFeeKobo > 0 ? <div className="flex justify-between"><dt className="text-muted-foreground">Service fee</dt><dd className="tabular-nums">{formatNaira(quote.serviceFeeKobo)}</dd></div> : null}
      {delivery ? <div className="flex justify-between"><dt className="text-muted-foreground">{delivery.label}</dt><dd className="tabular-nums">{delivery.kobo > 0 ? formatNaira(delivery.kobo) : 'Free'}</dd></div> : null}
      <div className="flex justify-between border-t border-border/60 pt-2 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatNaira(quote.totalKobo + (delivery?.kobo ?? 0))}</dd></div>
    </dl>
  );
}
