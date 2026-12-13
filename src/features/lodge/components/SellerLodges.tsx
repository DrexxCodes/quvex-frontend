'use client';

import { BedDouble, Plus, Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthedApi } from '@/features/orders/hooks/use-api';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { useInView } from '@/hooks/use-in-view';
import { formatDate, formatNaira } from '@/lib/format';
import { lodgeApi } from '../api';
import { ROOM_LABEL, STATUS_LABEL, STATUS_TABS, STATUS_TONE } from '../constants';
import { useDebounced } from '../hooks/use-debounced';
import type { LodgeStatus, SellerLodgeItem } from '../types';

/** The agent's lodges: status tabs with counts, search, newest edit first, 20 a page. */
export function SellerLodges() {
  const router = useRouter();
  const { run, signedIn } = useAuthedApi();
  const [tab, setTab] = useState<LodgeStatus | 'all'>('all');
  const [q, setQ] = useState('');
  const dq = useDebounced(q);
  const load = useCallback((cursor: string | null) => run((t) => lodgeApi.mine(t, tab, dq, cursor)), [run, tab, dq]);
  const list = usePaged<SellerLodgeItem, { counts: Record<string, number> }>(load, `${tab}|${dq}`, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);
  const counts = list.extra?.counts ?? {};
  const all = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div><h1 className="text-2xl font-bold tracking-tight">Lodges</h1><p className="text-sm text-muted-foreground">Rooms and flats students can pay for through escrow.</p></div>
        <Button onClick={() => router.push('/dashboard/lodges/new')}><Plus className="size-4" aria-hidden="true" />New lodge</Button>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Lodge status">
        {STATUS_TABS.map((t) => {
          const n = t.id === 'all' ? all : (counts[t.id] ?? 0);
          return <Chip key={t.id} role="tab" aria-selected={tab === t.id} selected={tab === t.id} onClick={() => setTab(t.id)}>{t.label}{n ? <span className="ml-1.5 tabular-nums opacity-70">{n}</span> : null}</Chip>;
        })}
      </div>

      <div className="relative"><Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input aria-label="Search your lodges" type="search" placeholder="Search by name" className="rounded-full pl-10" value={q} onChange={(e) => setQ(e.target.value)} /></div>

      <div>
        {list.error ? (
          <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        ) : list.loading && !list.items.length ? (
          <div className="space-y-3 p-2" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-card" />)}</div>
        ) : !list.items.length ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center"><span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><BedDouble className="size-6" aria-hidden="true" /></span><p className="font-medium">{q || tab !== 'all' ? 'No lodges here' : 'Add your first lodge'}</p><p className="max-w-xs text-sm text-muted-foreground">{q || tab !== 'all' ? 'Try another tab or search.' : 'Photos, itemised price and location. Students pay through escrow and you are paid when they confirm.'}</p></div>
        ) : (
          <ul className="space-y-3">
            {list.items.map((l) => (
              <li key={l.id}>
                <Card className="p-0 transition-colors hover:bg-muted/60">
                <Link href={`/dashboard/lodges/${l.id}`} className="flex items-center gap-4 rounded-panel px-3 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-muted text-muted-foreground">{l.coverUrl ? <Image src={l.coverUrl} alt="" fill sizes="64px" className="object-cover" /> : <BedDouble className="size-5" aria-hidden="true" />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{l.title}</span>
                    <span className="block truncate text-sm text-muted-foreground">{[l.roomType ? ROOM_LABEL[l.roomType] : null, l.zone, l.campus].filter(Boolean).join(' · ') || 'No details yet'}</span>
                    <span className="block text-xs text-muted-foreground">{l.status === 'active' && l.expiresAt ? `Listed until ${formatDate(l.expiresAt)}` : l.status === 'expired' ? 'Renew it to put it back in front of students' : `Edited ${formatDate(l.updatedAt)}`}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1"><span className="font-semibold tabular-nums">{l.totalKobo ? formatNaira(l.totalKobo) : '-'}</span><Badge tone={STATUS_TONE[l.status]}>{STATUS_LABEL[l.status]}</Badge></span>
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
