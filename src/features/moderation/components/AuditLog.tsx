'use client';

import { ScrollText } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { DatePicker } from '@/components/ui/DatePicker';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthedApi } from '@/features/orders/hooks/use-api';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { useInView } from '@/hooks/use-in-view';
import { formatDate, lagosDay } from '@/lib/format';
import { moderationApi } from '../api';
import { ACTION_LABEL } from '../constants';
import type { AuditEntry } from '../types';

/** Day boundaries in Lagos (UTC+1, no daylight saving), so "from 5 Dec" means 5 Dec in Nigeria. */
const startOfDay = (d: string) => new Date(`${d}T00:00:00+01:00`).toISOString();
const endOfDay = (d: string) => new Date(new Date(`${d}T00:00:00+01:00`).getTime() + 86_400_000).toISOString();

/** Who did what, newest first: filter by area, person, dates or free text. */
export function AuditLog() {
  const { run, signedIn } = useAuthedApi();
  const [area, setArea] = useState('');
  const [q, setQ] = useState('');
  const [actor, setActor] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [applied, setApplied] = useState({ q: '', actor: '', from: '', to: '' });
  const [areas, setAreas] = useState<string[]>([]);
  const load = useCallback(async (cursor: string | null) => {
    const page = await run((t) => moderationApi.audit(t, { area, q: applied.q, actor: applied.actor, ...(applied.from ? { from: startOfDay(applied.from) } : {}), ...(applied.to ? { to: endOfDay(applied.to) } : {}), cursor }));
    setAreas(page.areas);
    return page;
  }, [run, area, applied]);
  const list = usePaged<AuditEntry>(load, `${area}|${applied.q}|${applied.actor}|${applied.from}|${applied.to}`, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);
  const today = lagosDay(new Date());

  return (
    <div className="mx-auto max-w-4xl space-y-5 lg:max-w-5xl xl:max-w-7xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audit log</h1>
        <p className="text-sm text-muted-foreground">Every sensitive action by an admin, and automatic changes such as a suspension ending.</p>
      </div>
      <form className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]" onSubmit={(e) => { e.preventDefault(); setApplied({ q: q.trim(), actor: actor.trim(), from, to }); }}>
        <Input aria-label="Search actions and details" placeholder="Search text or an id" value={q} onChange={(e) => setQ(e.target.value)} />
        <Input aria-label="Admin email" placeholder="Admin email" value={actor} onChange={(e) => setActor(e.target.value)} />
        <div className="space-y-1.5"><p className="text-sm font-medium">From</p><DatePicker label="From date" className="h-12 rounded-2xl" value={from} max={to || today} onChange={setFrom} /></div>
        <div className="space-y-1.5"><p className="text-sm font-medium">To</p><DatePicker label="To date" className="h-12 rounded-2xl" value={to} min={from || undefined} max={today} onChange={setTo} /></div>
        <Button type="submit" size="lg" className="sm:col-span-2 xl:col-span-1 xl:px-8">Apply filters</Button>
      </form>
      {areas.length ? (
        <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Area">
          <Chip selected={!area} onClick={() => setArea('')}>All</Chip>
          {areas.map((a) => <Chip key={a} selected={area === a} onClick={() => setArea(a)}>{a.replace('_', ' ')}</Chip>)}
        </div>
      ) : null}
      <div>
        {list.error ? (
          <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        ) : list.loading && !list.items.length ? (
          <div className="space-y-3" aria-busy="true"><Skeleton className="h-14 rounded-card" /><Skeleton className="h-14 rounded-card" /><Skeleton className="h-14 rounded-card" /></div>
        ) : !list.items.length ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><ScrollText className="size-6" aria-hidden="true" /></span>
            <p className="font-medium">No entries match</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {list.items.map((e) => (
              <li key={e.id} className="grid gap-x-6 gap-y-1 px-4 py-3 rounded-card border border-border/60 bg-card shadow-card lg:grid-cols-[minmax(0,1fr)_auto]">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">{ACTION_LABEL[e.action] ?? e.action}</p>
                  <Badge tone="neutral">{e.action}</Badge>
                </div>
                <p className="text-xs text-muted-foreground lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-md lg:pt-0.5 lg:text-right">
                  {formatDate(e.createdAt, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })} · {e.actorEmail ?? (e.actorId ? e.actorId : 'System')}
                  {e.entityId ? ` · ${e.entityType} ${e.entityId.slice(0, 8)}` : ''}
                </p>
                {Object.keys(e.details).length ? (
                  <details className="min-w-0 text-xs text-muted-foreground">
                    <summary className="cursor-pointer select-none">Details</summary>
                    <pre className="mt-1 overflow-x-auto rounded-card bg-muted p-2">{JSON.stringify(e.details, null, 2)}</pre>
                  </details>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        <div ref={sentinel} aria-hidden="true" />
      </div>
    </div>
  );
}
