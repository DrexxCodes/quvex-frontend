'use client';

import { Search, Store } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Switch } from '@/components/ui/Switch';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { AdminBusinessReviews } from '@/features/reviews/components/AdminBusinessReviews';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { useInView } from '@/hooks/use-in-view';
import { formatDate } from '@/lib/format';
import { moderationApi } from '../api';
import { ACTION_LABEL, STATUS_LABEL, STATUS_TONE } from '../constants';
import type { AdminBusiness, AuditEntry, BusinessStatus } from '../types';

const FILTERS: Array<{ id: BusinessStatus | ''; label: string }> = [
  { id: '', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'active', label: 'Active' },
  { id: 'suspended', label: 'Suspended' },
  { id: 'banned', label: 'Banned' },
];
const DURATIONS: Array<{ days: number | null; label: string }> = [
  { days: 7, label: '7 days' },
  { days: 14, label: '14 days' },
  { days: 30, label: '30 days' },
  { days: null, label: 'Until I lift it' },
];

/** Every store: search, filter by status, and suspend, ban, restore or approve. Each action is audited on the server. */
export function BusinessesAdmin({ initialStatus = '' }: { initialStatus?: BusinessStatus | '' }) {
  const { run, signedIn } = useAuthedApi();
  const [status, setStatus] = useState<BusinessStatus | ''>(initialStatus);
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const load = useCallback((cursor: string | null) => run((t) => moderationApi.businesses(t, { status, q: term, cursor })), [run, status, term]);
  const list = usePaged<AdminBusiness>(load, `${status}|${term}`, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);

  return (
    <div className="mx-auto max-w-4xl space-y-5 lg:max-w-5xl xl:max-w-7xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Businesses</h1>
        <p className="text-sm text-muted-foreground">Suspend, ban or restore a store. A suspended seller sees a banner and cannot withdraw, but still receives orders.</p>
      </div>
      <form className="relative" role="search" onSubmit={(e) => { e.preventDefault(); setTerm(q.trim()); }}>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input type="search" aria-label="Search stores" placeholder="Store, @username or owner email" className="pl-12" value={q} onChange={(e) => { setQ(e.target.value); if (!e.target.value) setTerm(''); }} />
      </form>
      <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Status">
        {FILTERS.map((f) => <Chip key={f.id || 'all'} selected={status === f.id} onClick={() => setStatus(f.id)}>{f.label}</Chip>)}
      </div>
      {done ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{done}</p> : null}
      <div>
        {list.error ? (
          <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        ) : list.loading && !list.items.length ? (
          <div className="space-y-3" aria-busy="true"><Skeleton className="h-16 rounded-card" /><Skeleton className="h-16 rounded-card" /></div>
        ) : !list.items.length ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><Store className="size-6" aria-hidden="true" /></span>
            <p className="font-medium">No stores found</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {list.items.map((b) => (
              <li key={b.id} className="rounded-card border border-border/60 bg-card shadow-card">
                <button type="button" onClick={() => setOpen(b.id)} className="flex w-full items-center gap-3 rounded-card px-4 py-3.5 text-left hover:bg-muted/60">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{b.storeName} <span className="font-normal text-muted-foreground">@{b.username}</span></span>
                    <span className="block truncate text-sm text-muted-foreground">{b.ownerEmail ?? 'No owner email'} · joined {formatDate(b.createdAt)}</span>
                  </span>
                  {b.openReports ? <Badge tone="danger">{b.openReports} report{b.openReports > 1 ? 's' : ''}</Badge> : null}
                  <Badge tone={STATUS_TONE[b.status]}>{STATUS_LABEL[b.status]}</Badge>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div ref={sentinel} aria-hidden="true" />
      </div>
      <BusinessSheet id={open} onClose={() => setOpen(null)} onDone={(m) => { setDone(m); setOpen(null); void list.refresh(); }} />
    </div>
  );
}

type Mode = 'view' | 'suspend' | 'ban';

function BusinessSheet({ id, onClose, onDone }: { id: string | null; onClose: () => void; onDone: (message: string) => void }) {
  const { run } = useAuthedApi();
  const [d, setD] = useState<{ id: string; business: AdminBusiness; history: AuditEntry[] } | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('view');
  const [reason, setReason] = useState('');
  const [days, setDays] = useState<number | null>(7);
  const [block, setBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (id && loadedFor !== id) {
    setLoadedFor(id); setD(null); setError(null); setMode('view'); setReason(''); setDays(7); setBlock(false);
    run((t) => moderationApi.business(t, id)).then((r) => setD({ id, ...r })).catch((e) => setError(errorText(e)));
  }
  const b = d && d.id === id ? d.business : null;

  async function act(fn: (token: string) => Promise<unknown>, message: string) {
    setBusy(true); setError(null);
    try { await run(fn); onDone(message); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  const needReason = () => (reason.trim().length < 3 ? (setError('Give a reason (at least 3 characters). The owner sees it.'), true) : false);

  const footer = !b ? undefined : mode === 'view' ? (
    <div className="flex flex-wrap gap-3">
      {b.status === 'pending' ? <Button className="flex-1" loading={busy} onClick={() => void act((t) => moderationApi.approve(t, b.id), `${b.storeName} approved.`)}>Approve</Button> : null}
      {b.status === 'suspended' || b.status === 'banned' ? <Button className="flex-1" loading={busy} onClick={() => void act((t) => moderationApi.restore(t, b.id), `${b.storeName} restored.`)}>Restore</Button> : null}
      {b.status !== 'banned' ? <Button variant="danger" className="flex-1" onClick={() => { setError(null); setMode('suspend'); }}>{b.status === 'suspended' ? 'Change suspension' : 'Suspend'}</Button> : null}
      {b.status !== 'banned' ? <Button variant="danger" className="flex-1" onClick={() => { setError(null); setMode('ban'); }}>Ban</Button> : null}
    </div>
  ) : (
    <div className="flex gap-3">
      <Button variant="outline" className="flex-1" disabled={busy} onClick={() => { setMode('view'); setError(null); }}>Back</Button>
      {mode === 'suspend' ? (
        <Button variant="danger" className="flex-1" loading={busy} onClick={() => { if (!needReason()) void act((t) => moderationApi.suspend(t, b.id, { reason: reason.trim(), blockPublishing: block, ...(days ? { durationDays: days } : {}) }), `${b.storeName} suspended.`); }}>Suspend store</Button>
      ) : (
        <Button variant="danger" className="flex-1" loading={busy} onClick={() => { if (!needReason()) void act((t) => moderationApi.ban(t, b.id, reason.trim()), `${b.storeName} banned.`); }}>Ban store</Button>
      )}
    </div>
  );

  return (
    <Sheet open={Boolean(id)} onOpenChange={(o) => !o && !busy && onClose()} size="lg" title={b ? b.storeName : 'Store'} description={b ? `@${b.username} · ${b.ownerEmail ?? ''}` : undefined} footer={footer}>
      {!b ? (error ? <p role="alert" className="text-sm text-danger">{error}</p> : <Skeleton className="h-48 rounded-card" />) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={STATUS_TONE[b.status]}>{STATUS_LABEL[b.status]}</Badge>
            {b.badge ? <Badge tone="info">{b.badge} badge</Badge> : <Badge tone="neutral">No badge</Badge>}
            {b.openReports ? <Badge tone="danger">{b.openReports} open report{b.openReports > 1 ? 's' : ''}</Badge> : null}
            {b.status === 'suspended' && b.blockPublishing ? <Badge tone="warning">Publishing blocked</Badge> : null}
          </div>
          {b.statusReason ? <p className="rounded-card bg-muted px-3 py-2 text-sm"><span className="font-medium">Reason shown to the owner:</span> {b.statusReason}{b.suspendedUntil ? ` (ends ${formatDate(b.suspendedUntil)})` : ''}</p> : null}

          {mode === 'suspend' ? (
            <div className="space-y-4">
              <Field label="Reason (the owner sees this)">{(a) => <Textarea id={a.id} rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Selling items that do not match the listing" />}</Field>
              <div className="space-y-2">
                <p className="text-sm font-medium">How long</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Duration">{DURATIONS.map((x) => <Chip key={x.label} selected={days === x.days} onClick={() => setDays(x.days)}>{x.label}</Chip>)}</div>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-card bg-muted px-3 py-2">
                <div><p className="text-sm font-medium">Also block publishing</p><p className="text-xs text-muted-foreground">They cannot publish new listings while suspended.</p></div>
                <Switch checked={block} onCheckedChange={setBlock} aria-label="Also block publishing" />
              </div>
              <p className="text-xs text-muted-foreground">They keep receiving orders and can use the dashboard, but cannot withdraw.</p>
            </div>
          ) : mode === 'ban' ? (
            <div className="space-y-3">
              <Field label="Reason (the owner sees this)">{(a) => <Textarea id={a.id} rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Repeated fraud" />}</Field>
              <p className="text-xs text-muted-foreground">A banned store is hidden from shoppers and its owner cannot sell or withdraw. Only an admin can restore it.</p>
            </div>
          ) : (
            <>
            <section aria-label="History" className="space-y-2">
              <h3 className="text-sm font-semibold">History</h3>
              {d && d.history.length ? (
                <ul className="space-y-2">
                  {d.history.map((h) => (
                    <li key={h.id} className="rounded-card bg-muted/60 px-3 py-2 text-sm">
                      <p className="font-medium">{ACTION_LABEL[h.action] ?? h.action}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(h.createdAt, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })} · {h.actorEmail ?? 'System'}{typeof h.details.reason === 'string' ? ` · “${h.details.reason}”` : ''}</p>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-muted-foreground">No moderation actions yet.</p>}
            </section>
            <AdminBusinessReviews businessId={b.id} />
            </>
          )}
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
        </div>
      )}
    </Sheet>
  );
}
