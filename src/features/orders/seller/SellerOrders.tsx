'use client';

import { PackageOpen, Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { useInView } from '@/hooks/use-in-view';
import { sellerOrdersApi } from '../api';
import { OrderRow } from '../components/OrderCard';
import { SELLER_TABS } from '../constants';
import { useAuthedApi } from '../hooks/use-api';
import { useOpenFromLink } from '../hooks/use-open-from-link';
import { usePaged } from '../hooks/use-paged';
import type { OrderSummary } from '../types';
import { SellerOrderSheet } from './SellerOrderSheet';

/** The seller's orders: status tabs with counts, search by order number or buyer, and a detail sheet for the next step. */
export function SellerOrders() {
  const { run, signedIn } = useAuthedApi();
  const [tab, setTab] = useState<string>('all');
  const [q, setQ] = useState('');
  const [how, setHow] = useState<'all' | 'pickup' | 'delivery'>('all');
  const [open, setOpen] = useState<string | null>(null);
  useOpenFromLink(run, signedIn, setOpen);
  const list = usePaged<OrderSummary, { counts: Record<string, number>; fulfilmentCounts: { pickup: number; delivery: number } }>((cursor) => run((t) => sellerOrdersApi.list(t, { status: tab, q, fulfilment: how, cursor })), `${tab}|${q}|${how}`, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore);
  const counts = list.extra?.counts ?? {};
  const toCollect = list.extra?.fulfilmentCounts.pickup ?? 0;
  const toDeliver = list.extra?.fulfilmentCounts.delivery ?? 0;
  const all = Object.values(counts).reduce((n, c) => n + c, 0);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">{counts.paid ? `${counts.paid} new ${counts.paid === 1 ? 'order is' : 'orders are'} waiting for you.` : 'Move each order along so buyers can follow it.'}</p>
      </div>
      <div className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input aria-label="Search orders" type="search" placeholder="Order number, buyer name or email" className="rounded-full pl-10" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div role="group" aria-label="Order status" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {SELLER_TABS.map((t) => {
            const n = t.key === 'all' ? all : counts[t.key] ?? 0;
            return <Chip key={t.key} selected={tab === t.key} onClick={() => setTab(t.key)}>{t.label}{n ? <span className="ml-1.5 text-xs opacity-70">{n}</span> : null}</Chip>;
          })}
        </div>
        <div role="group" aria-label="Pickup or delivery" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <Chip selected={how === 'all'} onClick={() => setHow('all')}>All orders</Chip>
          <Chip selected={how === 'pickup'} onClick={() => setHow('pickup')}>Pickup{toCollect ? <span className="ml-1.5 text-xs opacity-70">{toCollect}</span> : null}</Chip>
          <Chip selected={how === 'delivery'} onClick={() => setHow('delivery')}>Delivery{toDeliver ? <span className="ml-1.5 text-xs opacity-70">{toDeliver}</span> : null}</Chip>
        </div>
        {list.error ? (
          <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        ) : list.loading && !list.items.length ? (
          <div className="space-y-3" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-card" />)}</div>
        ) : !list.items.length ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><PackageOpen className="size-6" aria-hidden="true" /></span>
            <p className="font-medium">{q || tab !== 'all' || how !== 'all' ? 'No orders match' : 'No orders yet'}</p>
            <p className="max-w-xs text-sm text-muted-foreground">{q || tab !== 'all' || how !== 'all' ? 'Try another tab, filter or search.' : 'When someone buys from your store, the order shows up here.'}</p>
          </div>
        ) : (
          <ul className="space-y-3">{list.items.map((o) => <li key={o.id}><Card className="p-1.5 sm:p-2"><OrderRow order={o} seller onOpen={() => setOpen(o.id)} /></Card></li>)}</ul>
        )}
        <div ref={sentinel} aria-hidden="true" />
        {list.more ? <Skeleton className="h-16 rounded-card" /> : null}
      </div>
      <SellerOrderSheet id={open} onClose={() => setOpen(null)} onChanged={() => void list.refresh()} />
    </div>
  );
}
