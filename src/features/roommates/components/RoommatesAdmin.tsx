'use client';

import { Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { useInView } from '@/hooks/use-in-view';
import { formatDate, formatNaira } from '@/lib/format';
import { roommatesApi } from '../api';
import { GENDER_LABEL, PREFERRED_LABEL } from '../constants';
import type { MyPost, QueueItem } from '../types';

/** Posts waiting for review (when approvals are on). Reports on posts, lodges, products and stores live in the Reports screen. */
export function RoommatesAdmin() {
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><h1 className="text-2xl font-bold tracking-tight">Roommates</h1><p className="text-sm text-muted-foreground">Approve or reject posts. Reported posts are handled in <Link href="/admin/reports" className="font-medium text-primary underline">Reports</Link>.</p></div>
      <ReviewQueue />
    </div>
  );
}

function ReviewQueue() {
  const { run, signedIn } = useAuthedApi();
  const [open, setOpen] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const load = useCallback((cursor: string | null) => run((t) => roommatesApi.queue(t, cursor)), [run]);
  const list = usePaged<QueueItem, { pending: number }>(load, 'queue', signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);
  return (
    <>
      {done ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{done}</p> : null}
      <Card className="p-2 sm:p-3">
        {list.error ? <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        : list.loading && !list.items.length ? <div className="space-y-3 p-2" aria-busy="true"><Skeleton className="h-16 rounded-card" /><Skeleton className="h-16 rounded-card" /></div>
        : !list.items.length ? <div className="flex flex-col items-center gap-2 py-12 text-center"><span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><Users className="size-6" aria-hidden="true" /></span><p className="font-medium">Nothing to review</p><p className="max-w-xs text-sm text-muted-foreground">Posts appear here when roommate approvals are switched on in settings.</p></div>
        : <ul className="divide-y divide-border/60">{list.items.map((it) => (
          <li key={it.id}><button type="button" onClick={() => setOpen(it.id)} className="flex w-full items-center gap-4 rounded-card px-2 py-3 text-left hover:bg-muted/60">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-muted">{it.coverUrl ? <Image src={it.coverUrl} alt="" fill sizes="56px" className="object-cover" /> : null}</span>
            <span className="min-w-0 flex-1"><span className="block truncate font-medium">{it.apartmentArea}</span><span className="block truncate text-sm text-muted-foreground">{it.zone}, {it.campus} · {it.authorName}</span></span>
            {it.reports ? <Badge tone="danger">{it.reports} report{it.reports > 1 ? 's' : ''}</Badge> : null}<span className="font-semibold tabular-nums">{formatNaira(it.rentSplitKobo)}</span></button></li>))}</ul>}
        <div ref={sentinel} aria-hidden="true" />
      </Card>
      <ReviewPost id={open} onClose={() => setOpen(null)} onDone={(m) => { setDone(m); setOpen(null); void list.refresh(); }} />
    </>
  );
}

function ReviewPost({ id, onClose, onDone }: { id: string | null; onClose: () => void; onDone: (m: string) => void }) {
  const { run } = useAuthedApi();
  const [d, setD] = useState<{ id: string; p: MyPost & { authorEmail: string } } | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  if (id && loadedFor !== id) {
    setLoadedFor(id); setD(null); setError(null); setRejecting(false); setReason('');
    run((t) => roommatesApi.review(t, id)).then((p) => setD({ id, p })).catch((e) => setError(errorText(e)));
  }
  const p = d && d.id === id ? d.p : null;
  async function decide(approve: boolean) {
    if (!id) return;
    if (!approve && reason.trim().length < 5) return setError('Give a reason (at least 5 characters).');
    setBusy(true); setError(null);
    try { await run((t) => (approve ? roommatesApi.approve(t, id) : roommatesApi.reject(t, id, reason.trim()))); onDone(approve ? 'Post approved and live.' : 'Post rejected. The author sees your reason.'); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  return (
    <Sheet open={Boolean(id)} onOpenChange={(o) => !o && !busy && onClose()} size="lg" title={p ? p.apartmentArea : 'Review post'} description={p ? `${p.ref} · ${p.authorEmail}` : undefined}
      footer={p ? (rejecting ? <div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setRejecting(false)}>Back</Button><Button variant="danger" className="flex-1" loading={busy} onClick={() => void decide(false)}>Send rejection</Button></div> : <div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setRejecting(true)}>Reject</Button><Button className="flex-1" loading={busy} onClick={() => void decide(true)}>Approve</Button></div>) : undefined}>
      {!p ? (error ? <p role="alert" className="text-sm text-danger">{error}</p> : <Skeleton className="h-64 rounded-card" />) : (
        <div className="space-y-4">
          <ul className="flex gap-2 overflow-x-auto">{p.photos.map((u) => <li key={u} className="relative size-28 shrink-0 overflow-hidden rounded-2xl bg-muted"><Image src={u} alt="" fill sizes="112px" className="object-cover" /></li>)}</ul>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted-foreground">Place</dt><dd>{p.zone}, {p.campus}</dd></div><div><dt className="text-muted-foreground">Move in</dt><dd>{formatDate(p.moveInDate)}</dd></div>
            <div><dt className="text-muted-foreground">Their share</dt><dd>{formatNaira(p.rentSplitKobo)}</dd></div><div><dt className="text-muted-foreground">Poster</dt><dd>{GENDER_LABEL[p.ownGender]} · wants {PREFERRED_LABEL[p.preferredGender].toLowerCase()}</dd></div>
            <div><dt className="text-muted-foreground">Phone</dt><dd>{p.contactPhone}</dd></div><div><dt className="text-muted-foreground">Says apartment is paid</dt><dd>Yes</dd></div>
          </dl>
          {p.houseNotes ? <p className="whitespace-pre-line text-sm text-muted-foreground">{p.houseNotes}</p> : null}
          {rejecting ? <Field label="Reason (the author sees this)">{(a) => <Textarea id={a.id} rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="The photos do not show the room" />}</Field> : null}
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
        </div>
      )}
    </Sheet>
  );
}
