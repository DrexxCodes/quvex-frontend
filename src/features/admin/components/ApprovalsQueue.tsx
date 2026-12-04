'use client';

import { ClipboardCheck, Package, Search } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { useInView } from '@/hooks/use-in-view';
import { formatDate, formatNaira, plural } from '@/lib/format';
import { useApprovals } from '../hooks/use-approvals';
import { ReviewSheet } from './ReviewSheet';

/** Products waiting for approval, oldest first so nobody waits longer than the person before them. */
export function ApprovalsQueue() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const list = useApprovals(q);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Approvals</h1>
        <p className="text-sm text-muted-foreground">{list.loading && !list.items.length ? 'Loading...' : `${plural(list.total, 'product')} waiting for review`}</p>
      </div>

      {done ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{done}</p> : null}

      <Card className="space-y-4 p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input aria-label="Search the queue" type="search" placeholder="Search by product or @store" className="rounded-full pl-10" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        {list.error ? (
          <div role="alert" className="space-y-3 py-6 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        ) : list.loading && !list.items.length ? (
          <div className="space-y-3" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 w-full rounded-card" />)}</div>
        ) : !list.items.length ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><ClipboardCheck className="size-6" aria-hidden="true" /></span>
            <p className="font-medium">{q ? 'Nothing matches that search' : 'All caught up'}</p>
            <p className="max-w-xs text-sm text-muted-foreground">{q ? 'Try a product name or a store username.' : 'Products appear here when sellers submit them and approvals are switched on.'}</p>
          </div>
        ) : (
          <ul className="divide-y divide-border/60">
            {list.items.map((it) => (
              <li key={it.id}>
                <button type="button" onClick={() => setOpen(it.id)} className="flex w-full items-center gap-4 rounded-card px-2 py-3 text-left transition-colors hover:bg-muted/60">
                  <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-muted text-muted-foreground">
                    {it.coverUrl ? <Image src={it.coverUrl} alt="" fill sizes="64px" className="object-cover" /> : <Package className="size-5" aria-hidden="true" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{it.title}</span>
                    <span className="block truncate text-sm text-muted-foreground">{it.business.storeName} (@{it.business.username}){it.categoryName ? ` · ${it.categoryName}` : ''}</span>
                    <span className="block text-xs text-muted-foreground">Submitted {formatDate(it.submittedAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-semibold tabular-nums">{it.priceKobo !== null ? formatNaira(it.priceKobo) : '-'}</span>
                    {it.business.status !== 'active' ? <Badge tone="warning">Store {it.business.status}</Badge> : null}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div ref={sentinel} aria-hidden="true" />
        {list.more ? <Skeleton className="h-20 w-full rounded-card" /> : null}
      </Card>

      <ReviewSheet
        id={open}
        onClose={() => setOpen(null)}
        onDecide={async (id, d) => {
          const title = list.items.find((i) => i.id === id)?.title ?? 'Product';
          await list.decide(id, d);
          setDone(d.kind === 'approve' ? `${title} approved.` : `${title} rejected. The seller can see your reason.`);
        }}
      />
    </div>
  );
}
