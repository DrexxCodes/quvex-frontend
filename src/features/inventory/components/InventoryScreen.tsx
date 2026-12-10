'use client';

import { AlertTriangle, ImageOff, PackageOpen, Pencil, Search } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthedApi, usePaged } from '@/features/orders';
import { useInView } from '@/hooks/use-in-view';
import { inventoryApi } from '../api';
import { FILTERS } from '../constants';
import type { InventoryCounts, InventoryFilter, InventoryItem } from '../types';
import { AlertsCard } from './AlertsCard';
import { BulkSheet } from './BulkSheet';
import { StockSheet } from './StockSheet';

function Stock({ item }: { item: InventoryItem }) {
  if (!item.trackQuantity) return <span className="text-sm text-muted-foreground">Not tracked</span>;
  const own = item.stockQuantity;
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {own !== null ? <span className="font-semibold">{own}</span> : <span className="text-sm text-muted-foreground">By option</span>}
      {item.low ? <Badge tone="warning"><AlertTriangle className="size-3" aria-hidden="true" />Low</Badge> : null}
      {own === 0 ? <Badge tone="danger">Out</Badge> : null}
      {item.held ? <span className="text-xs text-muted-foreground">{item.held} held</span> : null}
    </span>
  );
}

function Thumb({ item }: { item: InventoryItem }) {
  return (
    <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary-soft">
      {item.coverUrl ? <Image src={item.coverUrl} alt="" fill sizes="48px" className="object-cover" /> : <ImageOff className="size-5 text-muted-foreground" aria-hidden="true" />}
    </span>
  );
}

export function InventoryScreen() {
  const { run, signedIn } = useAuthedApi();
  const [filter, setFilter] = useState<InventoryFilter>('all');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [bulk, setBulk] = useState(false);
  const [version, setVersion] = useState(0);
  const list = usePaged<InventoryItem, { counts: InventoryCounts }>((cursor) => run((t) => inventoryApi.list(t, { filter, q, cursor })), `${filter}|${q}|${version}`, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore);
  const counts = list.extra?.counts;
  const saved = () => setVersion((v) => v + 1);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory</h1>
          <p className="text-sm text-muted-foreground">Keep counts right. We alert you once when a product runs low.</p>
        </div>
        <Button variant="outline" onClick={() => setBulk(true)} disabled={!list.items.length}><Pencil className="size-4" aria-hidden="true" />Edit in bulk</Button>
      </header>

      {counts?.low ? <AlertsCard key={version} /> : null}

      <div className="relative">
        <label htmlFor="inv-q" className="sr-only">Search products</label>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input id="inv-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder="Search by name or SKU" autoComplete="off" className="h-12 w-full rounded-full border border-transparent bg-input pl-12 pr-4 text-base focus:border-ring focus:bg-background focus:outline-none focus:ring-2 focus:ring-ring/30" />
      </div>

      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Filter by stock">
        <div className="flex w-max gap-2">
          {FILTERS.map((f) => (
            <Chip key={f.key} selected={filter === f.key} onClick={() => setFilter(f.key)}>{f.label}{counts ? ` ${counts[f.key]}` : ''}</Chip>
          ))}
        </div>
      </div>

      {list.error ? <Card role="alert" className="text-sm text-danger">{list.error}</Card> : null}
      {list.loading ? <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[72px] w-full" />)}</div> : null}
      {!list.loading && !list.items.length && !list.error ? (
        <Card className="flex flex-col items-center gap-2 py-12 text-center"><PackageOpen className="size-8 text-muted-foreground" aria-hidden="true" /><p className="font-semibold">Nothing here</p><p className="text-sm text-muted-foreground">{q || filter !== 'all' ? 'No products match.' : 'Add a product to start counting stock.'}</p></Card>
      ) : null}

      {list.items.length ? (
        <Card className="divide-y divide-border/60 p-0">
          {list.items.map((item) => (
            <button key={item.id} type="button" onClick={() => setEditing(item)} aria-label={`Edit stock for ${item.title}`} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none">
              <Thumb item={item} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{item.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{item.sku ? `SKU ${item.sku}` : 'No SKU'}{item.variants.length ? ` · ${item.variants.length} counted ${item.variants.length === 1 ? 'option' : 'options'}` : ''}</span>
              </span>
              <Stock item={item} />
            </button>
          ))}
        </Card>
      ) : null}

      {list.more ? <Skeleton className="h-[72px] w-full" /> : null}
      {list.hasMore ? <div ref={sentinel} aria-hidden="true" className="h-px" /> : null}
      {!list.hasMore && list.items.length > 20 ? <p className="py-2 text-center text-sm text-muted-foreground" role="status">That is every product.</p> : null}

      <StockSheet item={editing} onClose={() => setEditing(null)} onSaved={saved} />
      <BulkSheet open={bulk} items={list.items} onClose={() => setBulk(false)} onSaved={saved} />
    </div>
  );
}
