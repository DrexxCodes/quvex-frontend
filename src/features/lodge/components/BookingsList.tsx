'use client';

import { ReceiptText, Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { useAuthedApi } from '@/features/orders/hooks/use-api';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { useInView } from '@/hooks/use-in-view';
import { formatDate, formatNaira } from '@/lib/format';
import { lodgeApi } from '../api';
import { ADMIN_TABS, SELLER_TABS } from '../constants';
import { useDebounced } from '../hooks/use-debounced';
import type { AdminQueue, BookingSummary } from '../types';
import { EscrowBadge } from './EscrowBadge';

export type BookingsMode = 'buyer' | 'seller' | 'admin';

const COPY: Record<BookingsMode, { title: string; sub: string; empty: string }> = {
  buyer: { title: 'My lodge bookings', sub: 'Lodges you paid for through escrow.', empty: 'You have not booked a lodge yet. Browse lodges to find yours.' },
  seller: { title: 'Lodge bookings', sub: 'Students who paid for your lodges. Money is released to your wallet when they confirm or the window ends.', empty: 'No one has booked a lodge yet.' },
  admin: { title: 'Escrow centre', sub: 'Decide disputes, watch held money and send refunds that did not go out.', empty: 'Nothing in this queue.' },
};

/** One list for the student, the agent and the admin. Same card, different tabs and links. */
export function BookingsList({ mode, hrefBase }: { mode: BookingsMode; hrefBase: string }) {
  const { run, signedIn } = useAuthedApi();
  const [tab, setTab] = useState<string>(mode === 'admin' ? 'disputed' : 'all');
  const [q, setQ] = useState('');
  const dq = useDebounced(q);
  const load = useCallback(
    (cursor: string | null) =>
      run((t) => (mode === 'buyer' ? lodgeApi.myBookings(t, cursor).then((p) => ({ ...p, counts: {} as Record<string, number> })) : mode === 'seller' ? lodgeApi.sellerBookings(t, tab, cursor) : lodgeApi.adminBookings(t, tab as AdminQueue, dq, cursor))),
    [run, mode, tab, dq],
  );
  const list = usePaged<BookingSummary, { counts: Record<string, number> }>(load, `${mode}|${tab}|${dq}`, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);
  const counts = list.extra?.counts ?? {};
  const tabs = mode === 'admin' ? ADMIN_TABS : mode === 'seller' ? SELLER_TABS : [];
  const c = COPY[mode];

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><h1 className="text-2xl font-bold tracking-tight">{c.title}</h1><p className="text-sm text-muted-foreground">{c.sub}</p></div>

      {tabs.length ? (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Filter bookings">
          {tabs.map((t) => (
            <Chip key={t.id} selected={tab === t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label}{mode === 'admin' && counts[t.id] ? <Badge tone={t.id === 'disputed' ? 'danger' : 'neutral'} className="ml-2 px-1.5 py-0.5">{counts[t.id]}</Badge> : null}
            </Chip>
          ))}
        </div>
      ) : null}

      {mode === 'admin' ? (
        <div className="relative"><Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input aria-label="Search bookings" type="search" placeholder="Search by LG- number or student email" className="rounded-full pl-10" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      ) : null}

      <div>
        {list.error ? (
          <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        ) : list.loading && !list.items.length ? (
          <div className="space-y-3 p-2" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-card" />)}</div>
        ) : !list.items.length ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center"><span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><ReceiptText className="size-6" aria-hidden="true" /></span><p className="max-w-xs text-sm text-muted-foreground">{c.empty}</p>{mode === 'buyer' ? <Link href="/lodges" className="tap font-medium text-primary">Browse lodges</Link> : null}</div>
        ) : (
          <ul className="space-y-3">
            {list.items.map((b) => (
              <li key={b.id}>
                <Card className="p-0 transition-colors hover:bg-muted/60">
                <Link href={`${hrefBase}/${b.id}`} className="flex items-center gap-4 rounded-panel px-3 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-muted">{b.coverUrl ? <Image src={b.coverUrl} alt="" fill sizes="64px" className="object-cover" /> : null}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{b.title}</span>
                    <span className="block truncate text-sm text-muted-foreground">{b.number}{b.buyerEmail ? ` · ${b.buyerEmail}` : ` · ${b.storeName}`}</span>
                    <span className="block text-xs text-muted-foreground">{formatDate(b.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}{b.status === 'held' && b.releaseAt ? ` · releases ${formatDate(b.releaseAt)}` : ''}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1"><span className="font-semibold tabular-nums">{formatNaira(b.totalKobo)}</span><EscrowBadge status={b.status} />{b.refundStatus === 'failed' ? <Badge tone="danger">Refund failed</Badge> : null}</span>
                </Link>
                </Card>
              </li>
            ))}
          </ul>
        )}
        <div ref={sentinel} aria-hidden="true" />
        {list.more ? <Skeleton className="mt-3 h-20 rounded-card" /> : null}
      </div>
    </div>
  );
}
