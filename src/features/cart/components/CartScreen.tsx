'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCart } from '../CartProvider';
import { useQuote } from '../hooks/use-quote';
import { CartLines, MixedCartNotice, QuoteTotals } from './CartLines';

/** The /cart page. Lines come grouped by seller; the total is the server's. Checkout stays off while any line cannot be bought. */
export function CartScreen() {
  const { lines, ready } = useCart();
  const { quote, loading, error, retry } = useQuote(lines, ready);

  if (!ready) return <Skeleton className="mx-auto h-64 max-w-3xl rounded-panel" />;
  if (!lines.length) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-20 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><ShoppingBag className="size-8" aria-hidden="true" /></span>
        <h1 className="text-xl font-bold">Your basket is empty</h1>
        <p className="text-sm text-muted-foreground">Open a seller&apos;s store and add what you want from them. A basket holds one store&apos;s items. For a single item, use Buy now on its page.</p>
        <Link href="/categories" className="tap mt-2 inline-flex h-12 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground">Browse categories</Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <h1 className="text-2xl font-bold tracking-tight">Basket</h1>
      {error && !quote ? (
        <div role="alert" className="space-y-3 py-10 text-center"><p className="text-sm text-danger">{error}</p><Button variant="outline" onClick={retry}>Try again</Button></div>
      ) : !quote ? (
        <div className="space-y-3" aria-busy="true"><Skeleton className="h-40 rounded-panel" /><Skeleton className="h-40 rounded-panel" /></div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
          <div className={loading ? 'space-y-4 opacity-70 transition-opacity' : 'space-y-4 transition-opacity'}><MixedCartNotice quote={quote} /><CartLines quote={quote} /></div>
          <Card className="space-y-4 lg:sticky lg:top-24">
            <h2 className="font-semibold">Order summary</h2>
            <QuoteTotals quote={quote} />
            <p className="text-xs text-muted-foreground">Delivery or pickup is chosen at checkout, where any delivery fee is shown before you pay.</p>
            {quote.groups.length > 1 ? (
              <p role="alert" className="rounded-card bg-warning-soft px-3 py-2 text-sm text-warning">Keep one store above to continue.</p>
            ) : quote.payable ? (
              <Link href="/checkout" className="tap inline-flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground shadow-card hover:bg-primary-hover">Checkout</Link>
            ) : (
              <p role="alert" className="rounded-card bg-warning-soft px-3 py-2 text-sm text-warning">Fix the items marked above to continue.</p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
