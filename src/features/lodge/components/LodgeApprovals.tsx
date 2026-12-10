'use client';

import { BedDouble, ClipboardCheck } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { useInView } from '@/hooks/use-in-view';
import { formatDate, formatNaira, plural } from '@/lib/format';
import { lodgeApi } from '../api';
import { ROOM_LABEL } from '../constants';
import type { ReviewDetail, ReviewItem } from '../types';
import { Gallery } from './Gallery';
import { PriceBreakdown } from './PriceBreakdown';

/** Lodges waiting for review, oldest first. Shown when the admin turned on "review lodges before they go live". */
export function LodgeApprovals() {
  const { run, signedIn } = useAuthedApi();
  const [open, setOpen] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const load = useCallback((cursor: string | null) => run((t) => lodgeApi.queue(t, cursor)), [run]);
  const list = usePaged<ReviewItem, { total: number }>(load, 'queue', signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><h1 className="text-2xl font-bold tracking-tight">Lodge approvals</h1><p className="text-sm text-muted-foreground">{list.loading && !list.items.length ? 'Loading...' : `${plural(list.extra?.total ?? list.items.length, 'lodge')} waiting for review`}</p></div>
      {done ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{done}</p> : null}
      <Card className="p-2 sm:p-3">
        {list.error ? <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        : list.loading && !list.items.length ? <div className="space-y-3 p-2" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-card" />)}</div>
        : !list.items.length ? <div className="flex flex-col items-center gap-2 py-12 text-center"><span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><ClipboardCheck className="size-6" aria-hidden="true" /></span><p className="font-medium">All caught up</p><p className="max-w-xs text-sm text-muted-foreground">Lodges appear here when agents submit them and lodge approvals are switched on in settings.</p></div>
        : <ul className="divide-y divide-border/60">{list.items.map((it) => (
          <li key={it.id}><button type="button" onClick={() => setOpen(it.id)} className="flex w-full items-center gap-4 rounded-card px-2 py-3 text-left transition-colors hover:bg-muted/60">
            <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-muted text-muted-foreground">{it.coverUrl ? <Image src={it.coverUrl} alt="" fill sizes="64px" className="object-cover" /> : <BedDouble className="size-5" aria-hidden="true" />}</span>
            <span className="min-w-0 flex-1"><span className="block truncate font-medium">{it.title}</span><span className="block truncate text-sm text-muted-foreground">{it.storeName}{it.zone ? ` · ${it.zone}` : ''}</span>{it.submittedAt ? <span className="block text-xs text-muted-foreground">Submitted {formatDate(it.submittedAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span> : null}</span>
            <span className="font-semibold tabular-nums">{formatNaira(it.totalKobo)}</span></button></li>))}</ul>}
        <div ref={sentinel} aria-hidden="true" />
        {list.more ? <Skeleton className="m-2 h-20 rounded-card" /> : null}
      </Card>
      <ReviewLodge id={open} onClose={() => setOpen(null)} onDone={(msg) => { setDone(msg); setOpen(null); void list.refresh(); }} />
    </div>
  );
}

function ReviewLodge({ id, onClose, onDone }: { id: string | null; onClose: () => void; onDone: (msg: string) => void }) {
  const { run } = useAuthedApi();
  const [detail, setDetail] = useState<{ id: string; d: ReviewDetail } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  if (id && loadedFor !== id) {
    setLoadedFor(id); setDetail(null); setError(null); setReason(''); setRejecting(false);
    run((t) => lodgeApi.review(t, id)).then((d) => setDetail({ id, d })).catch((e) => setError(errorText(e)));
  }
  const l = detail && detail.id === id ? detail.d : null;

  async function decide(kind: 'approve' | 'reject') {
    if (!id || !l) return;
    if (kind === 'reject' && reason.trim().length < 5) return setError('Give the agent a reason (at least 5 characters).');
    setBusy(true); setError(null);
    try {
      await run((t) => (kind === 'approve' ? lodgeApi.approve(t, id) : lodgeApi.reject(t, id, reason.trim())));
      onDone(kind === 'approve' ? `${l.lodge.title} approved and live.` : `${l.lodge.title} rejected. The agent can see your reason.`);
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }

  return (
    <Sheet open={Boolean(id)} onOpenChange={(o) => !o && !busy && onClose()} size="lg" title={l?.lodge.title ?? 'Review lodge'} description={l ? `${l.business.storeName} (@${l.business.username}) · ${l.business.contactPhone}` : undefined}
      footer={l ? (rejecting ? <div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setRejecting(false)}>Back</Button><Button variant="danger" className="flex-1" loading={busy} onClick={() => void decide('reject')}>Send rejection</Button></div> : <div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setRejecting(true)}>Reject</Button><Button className="flex-1" loading={busy} onClick={() => void decide('approve')}>Approve</Button></div>) : undefined}>
      {!l ? (error ? <p role="alert" className="text-sm text-danger">{error}</p> : <Skeleton className="h-64 rounded-card" />) : (
        <div className="space-y-5">
          <Gallery media={l.lodge.media} title={l.lodge.title} />
          <PriceBreakdown rent={l.lodge.annualRentKobo} caution={l.lodge.cautionFeeKobo} agency={l.lodge.agencyFeeKobo} total={l.lodge.totalKobo} />
          <dl className="grid grid-cols-2 gap-3 text-sm"><div><dt className="text-muted-foreground">Room</dt><dd>{l.lodge.roomType ? ROOM_LABEL[l.lodge.roomType] : '-'}</dd></div><div><dt className="text-muted-foreground">Place</dt><dd>{[l.lodge.zone, l.lodge.campus, l.lodge.state].filter(Boolean).join(', ') || '-'}</dd></div></dl>
          <p className="whitespace-pre-line text-sm text-muted-foreground">{l.lodge.description}</p>
          {l.lodge.amenities.length ? <p className="text-sm">{l.lodge.amenities.join(' · ')}</p> : null}
          {rejecting ? <Field label="Reason (the agent sees this)">{(a) => <Textarea id={a.id} rows={4} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="The photos do not show the room" />}</Field> : null}
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
        </div>
      )}
    </Sheet>
  );
}
