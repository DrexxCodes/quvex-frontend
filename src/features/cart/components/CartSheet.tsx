'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Sheet } from '@/components/sheet';
import { formatNaira } from '@/lib/format';
import { useCart } from '../CartProvider';
import { useQuote } from '../hooks/use-quote';
import { CartLines } from './CartLines';

/** The cart from anywhere in the app: opens from the header button, or right after Add to cart. */
export function CartSheet() {
  const { lines, sheetOpen, closeSheet } = useCart();
  const { quote, loading, error, retry } = useQuote(lines, sheetOpen);
  const empty = lines.length === 0;
  return (
    <Sheet
      open={sheetOpen}
      onOpenChange={(o) => !o && closeSheet()}
      title="Your cart"
      size="md"
      footer={
        empty ? null : (
          <div className="space-y-2">
            <div className="flex items-baseline justify-between"><span className="text-sm text-muted-foreground">Total</span><span className="text-lg font-semibold tabular-nums">{quote ? formatNaira(quote.totalKobo) : '...'}</span></div>
            <div className="grid grid-cols-2 gap-2">
              <Link href="/cart" onClick={closeSheet} className="tap inline-flex h-12 items-center justify-center rounded-full border border-border text-sm font-medium hover:bg-muted">View cart</Link>
              <Link href="/checkout" onClick={closeSheet} aria-disabled={quote ? !quote.payable : true} className={`tap inline-flex h-12 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground ${quote?.payable ? '' : 'pointer-events-none opacity-50'}`}>Checkout</Link>
            </div>
          </div>
        )
      }
    >
      {empty ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><ShoppingBag className="size-7" aria-hidden="true" /></span>
          <p className="font-medium">Your cart is empty</p>
          <Button variant="soft" onClick={closeSheet}>Keep shopping</Button>
        </div>
      ) : error && !quote ? (
        <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{error}</p><Button variant="outline" onClick={retry}>Try again</Button></div>
      ) : !quote ? (
        <div className="space-y-3" aria-busy="true"><Skeleton className="h-32 w-full rounded-panel" /><Skeleton className="h-32 w-full rounded-panel" /></div>
      ) : (
        <div className={loading ? 'opacity-70 transition-opacity' : 'transition-opacity'}><CartLines quote={quote} /></div>
      )}
    </Sheet>
  );
}
