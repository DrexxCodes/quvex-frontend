'use client';

import { ChevronRight, ImageOff, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { QuantityStepper } from '@/features/cart';
import { saveDirectLines } from '@/features/checkout/storage';
import { ReportButton } from '@/features/roommates';
import { SellerCard } from '@/features/seller';
import { cn } from '@/lib/cn';
import { formatNaira } from '@/lib/format';
import { revealForAttention } from '@/lib/reveal';
import { RichText } from '../components/RichText';
import { isBuyable, maxQuantity, missingGroups, selectedValueIds, unitPriceKobo } from './selection';
import type { ProductDetail, Selection } from './types';
import { StartChatButton } from '@/features/chat';

function Gallery({ p }: { p: ProductDetail }) {
  const images = useMemo(() => {
    const list = p.media.filter((m) => m.kind === 'image').map((m) => m.url);
    return list.length ? list : p.coverUrl ? [p.coverUrl] : [];
  }, [p]);
  const [i, setI] = useState(0);
  const current = images[i];
  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-panel bg-primary-soft">
        {current ? <Image src={current} alt={p.title} fill priority sizes="(min-width:1024px) 40vw, 100vw" className={cn('object-cover', p.status === 'sold_out' && 'opacity-60')} /> : <span className="grid size-full place-items-center text-muted-foreground"><ImageOff className="size-10" aria-hidden="true" /></span>}
        {p.status === 'sold_out' ? <Badge tone="neutral" className="absolute left-3 top-3">Sold out</Badge> : null}
      </div>
      {images.length > 1 ? (
        <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="More photos">
          {images.map((url, idx) => (
            <li key={url} className="shrink-0">
              <button type="button" aria-label={`Photo ${idx + 1}`} aria-current={idx === i} onClick={() => setI(idx)} className={cn('relative block size-16 overflow-hidden rounded-xl border-2 bg-muted', idx === i ? 'border-primary' : 'border-transparent')}>
                <Image src={url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** The product page: photos, options with live price, quantity, and a floating Buy now bar. Buying several things from one seller is done on that seller's store page. */
export function ProductPage({ product: p }: { product: ProductDetail }) {
  const router = useRouter();
  const [sel, setSel] = useState<Selection>({});
  const [qty, setQty] = useState(1);
  const [warn, setWarn] = useState(false);

  const missing = missingGroups(p, sel);
  const max = maxQuantity(p, sel);
  const buyable = isBuyable(p) && max !== 0;
  const unit = unitPriceKobo(p, sel);
  const quantity = max !== null ? Math.min(qty, Math.max(max, 1)) : qty;
  const onSale = p.compareAtPriceKobo !== null && p.compareAtPriceKobo > p.priceKobo;

  const line = () => ({ productId: p.id, quantity, valueIds: selectedValueIds(p, sel) });
  const guard = (): boolean => {
    if (missing.length) {
      setWarn(true);
      // The options can be well above the Buy bar, and on a phone that is off screen: take the shopper to the first one still to choose.
      const group = document.getElementById(`option-${missing[0]!.id}`);
      revealForAttention(group, group?.querySelector<HTMLElement>('button:not(:disabled)'));
      return false;
    }
    return true;
  };
  const buyNow = () => {
    if (!guard()) return;
    // Buy now checks this one product out on its own; the store basket is left alone.
    saveDirectLines([line()]);
    router.push('/checkout?now=1');
  };

  return (
    <div className="mx-auto max-w-6xl pb-28">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/categories" className="hover:text-foreground">Categories</Link>
        {p.category ? (<><ChevronRight className="size-4" aria-hidden="true" /><Link href={`/categories/${p.category.slug}`} className="hover:text-foreground">{p.category.name}</Link></>) : null}
      </nav>

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
        <Gallery p={p} />

        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {p.condition !== 'new' ? <Badge tone="info" className="capitalize">{p.condition}</Badge> : null}
              {p.lowStock && p.available ? <Badge tone="warning">Only {p.available} left</Badge> : null}
            </div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{p.title}</h1>
            <p className="flex items-baseline gap-3">
              <span className="text-3xl font-bold tracking-tight tabular-nums">{formatNaira(unit)}</span>
              {onSale ? <s className="text-base text-muted-foreground tabular-nums">{formatNaira(p.compareAtPriceKobo!)}</s> : null}
            </p>
          </div>

          <SellerCard seller={p.seller} />
          <div className="flex flex-wrap items-center gap-3"><StartChatButton target={{ type: 'product', id: p.id }} label="Chat with seller" /><ReportButton targetType="product" targetId={p.id} label="Report this product" /></div>

          {p.groups.map((g) => {
            const invalid = warn && g.required && !sel[g.id];
            return (
              <fieldset key={g.id} id={`option-${g.id}`} className="space-y-2">
                <legend className="text-sm font-semibold">{g.name}{g.required ? <span className="text-danger" aria-hidden="true"> *</span> : <span className="font-normal text-muted-foreground"> (optional)</span>}</legend>
                <div className="flex flex-wrap gap-2">
                  {g.values.map((v) => {
                    const on = sel[g.id] === v.id;
                    return (
                      <Chip
                        key={v.id}
                        selected={on}
                        disabled={v.soldOut}
                        aria-label={`${v.label}${v.soldOut ? ', sold out' : ''}${v.priceAdjustmentKobo ? `, ${v.priceAdjustmentKobo > 0 ? 'plus' : 'minus'} ${formatNaira(Math.abs(v.priceAdjustmentKobo))}` : ''}`}
                        onClick={() => {
                          setSel((s) => {
                            const next = { ...s };
                            if (on && !g.required) delete next[g.id];
                            else next[g.id] = v.id;
                            return next;
                          });
                          setWarn(false);
                        }}
                        className={cn(v.soldOut && 'line-through opacity-50', invalid && !on && 'ring-1 ring-danger')}
                      >
                        {v.label}
                        {v.priceAdjustmentKobo ? <span className="ml-1.5 text-xs opacity-70">{v.priceAdjustmentKobo > 0 ? '+' : '-'}{formatNaira(Math.abs(v.priceAdjustmentKobo))}</span> : null}
                      </Chip>
                    );
                  })}
                </div>
                {invalid ? <p role="alert" className="text-sm text-danger">Choose a {g.name.toLowerCase()} to continue.</p> : null}
              </fieldset>
            );
          })}

          {buyable ? (
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold">Quantity</span>
              <QuantityStepper value={quantity} onChange={setQty} max={max} />
              {max !== null && max <= 5 ? <span className="text-xs text-muted-foreground">{max} available</span> : null}
            </div>
          ) : (
            <p role="status" className="rounded-card bg-neutral-soft px-4 py-3 text-sm text-neutral">{p.status === 'sold_out' || p.available === 0 ? 'This item is sold out.' : 'The option you chose is sold out. Pick another.'}</p>
          )}

          <p className="flex items-start gap-2 rounded-card bg-primary-soft px-4 py-3 text-sm text-primary-soft-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />Quvex ensures a secure and seamless shopping experience, you will be paying from our secure payment provider's gateway.</p>

          {p.description ? (<section className="space-y-2"><h2 className="text-lg font-semibold">About this item</h2><RichText source={p.description} /></section>) : null}
          {p.sku ? <p className="text-xs text-muted-foreground">SKU {p.sku}</p> : null}
        </div>
      </div>

      <div className="glass fixed inset-x-3 bottom-[max(5.25rem,env(safe-area-inset-bottom))] z-30 mx-auto max-w-3xl rounded-full p-2 shadow-float md:bottom-4">
        <div className="flex items-center gap-2">
          <div className="hidden pl-4 sm:block"><p className="text-xs text-muted-foreground">Total</p><p className="font-semibold tabular-nums">{formatNaira(unit * quantity)}</p></div>
          <Button size="lg" className="flex-1" disabled={!buyable} onClick={buyNow}>Buy now</Button>
        </div>
      </div>
    </div>
  );
}
