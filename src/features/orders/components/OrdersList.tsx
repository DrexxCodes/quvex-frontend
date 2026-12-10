'use client';

import { PackageOpen } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useInView } from '@/hooks/use-in-view';
import { ordersApi } from '../api';
import { useAuthedApi } from '../hooks/use-api';
import { usePaged } from '../hooks/use-paged';
import type { OrderSummary } from '../types';
import { OrderRow } from './OrderCard';

/** /orders: the signed-in buyer's orders, newest first. */
export function OrdersList() {
  const router = useRouter();
  const { run, ready, signedIn } = useAuthedApi();
  const list = usePaged<OrderSummary>((cursor) => run((t) => ordersApi.mine(t, cursor)), 'mine', signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore);

  if (ready && !signedIn) {
    return (
      <Card className="mx-auto max-w-md space-y-2 py-10 text-center">
        <p className="font-medium">Sign in to see your orders</p>
        <p className="text-sm text-muted-foreground">Bought as a guest? Open the link from your receipt email.</p>
        <Link href="/login?next=/orders" className="font-semibold text-primary underline">Sign in</Link>
      </Card>
    );
  }
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">My orders</h1>
      <Card className="p-3 sm:p-4">
        {list.error ? (
          <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        ) : list.loading && !list.items.length ? (
          <div className="space-y-3" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-card" />)}</div>
        ) : !list.items.length ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><PackageOpen className="size-6" aria-hidden="true" /></span>
            <p className="font-medium">No orders yet</p>
            <Link href="/categories" className="text-sm font-semibold text-primary underline">Start shopping</Link>
          </div>
        ) : (
          <ul className="divide-y divide-border/60">{list.items.map((o) => <li key={o.id}><OrderRow order={o} onOpen={() => router.push(`/orders/${o.id}`)} /></li>)}</ul>
        )}
        <div ref={sentinel} aria-hidden="true" />
        {list.more ? <Skeleton className="h-16 rounded-card" /> : null}
      </Card>
    </div>
  );
}
