'use client';

import { BadgeCheck, Trash2, UserCheck } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Field, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { useInView } from '@/hooks/use-in-view';
import { formatDate } from '@/lib/format';
import { verificationApi } from '../api';
import { ID_LABEL, KIND_TITLE } from '../constants';
import type { QueueItem, ReviewDetail, VerificationStatus } from '../types';

const TABS: Array<{ id: VerificationStatus; label: string }> = [{ id: 'pending', label: 'Waiting' }, { id: 'approved', label: 'Approved' }, { id: 'rejected', label: 'Rejected' }];

/** The admin's identity queue: oldest first, ID and selfie side by side, approve or reject with a reason. */
export function VerificationQueue() {
  const { run, signedIn } = useAuthedApi();
  const [tab, setTab] = useState<VerificationStatus>('pending');
  const [open, setOpen] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const load = useCallback((cursor: string | null) => run((t) => verificationApi.queue(t, tab, cursor)), [run, tab]);
  const list = usePaged<QueueItem, { counts: Record<string, number> }>(load, tab, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);
  const counts = list.extra?.counts ?? {};

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><h1 className="text-2xl font-bold tracking-tight">Verifications</h1><p className="text-sm text-muted-foreground">Check each ID against the live selfie. Photos are private and shown here for a few minutes only.</p></div>
      <div className="flex gap-2" role="tablist" aria-label="Status">{TABS.map((t) => <Chip key={t.id} role="tab" aria-selected={tab === t.id} selected={tab === t.id} onClick={() => setTab(t.id)}>{t.label}{counts[t.id] ? <span className="ml-1.5 tabular-nums opacity-70">{counts[t.id]}</span> : null}</Chip>)}</div>
      {done ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{done}</p> : null}
      <Card className="p-2 sm:p-3">
        {list.error ? <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        : list.loading && !list.items.length ? <div className="space-y-3 p-2" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-card" />)}</div>
        : !list.items.length ? <div className="flex flex-col items-center gap-2 py-12 text-center"><span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><UserCheck className="size-6" aria-hidden="true" /></span><p className="font-medium">{tab === 'pending' ? 'Nobody is waiting' : 'Nothing here'}</p></div>
        : <ul className="divide-y divide-border/60">{list.items.map((it) => (
          <li key={it.id}><button type="button" onClick={() => setOpen(it.id)} className="flex w-full items-center gap-4 rounded-card px-2 py-3 text-left transition-colors hover:bg-muted/60">
            <span className="min-w-0 flex-1"><span className="block truncate font-medium">{it.name}{it.storeName ? ` · ${it.storeName}` : ''}</span><span className="block truncate text-sm text-muted-foreground">{it.email}</span><span className="block text-xs text-muted-foreground">Sent {formatDate(it.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span></span>
            <Badge tone={it.kind === 'student' ? 'info' : it.kind === 'merchant' ? 'success' : 'purple'}>{KIND_TITLE[it.kind]}</Badge></button></li>))}</ul>}
        <div ref={sentinel} aria-hidden="true" />
        {list.more ? <Skeleton className="m-2 h-16 rounded-card" /> : null}
      </Card>
      <Review id={open} onClose={() => setOpen(null)} onDone={(m) => { setDone(m); setOpen(null); void list.refresh(); }} />
    </div>
  );
}

function Review({ id, onClose, onDone }: { id: string | null; onClose: () => void; onDone: (msg: string) => void }) {
  const { run } = useAuthedApi();
  const [d, setD] = useState<{ id: string; v: ReviewDetail } | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState<'approve' | 'reject' | 'delete' | null>(null);

  if (id && loadedFor !== id) {
    setLoadedFor(id); setD(null); setError(null); setRejecting(false); setReason('');
    run((t) => verificationApi.review(t, id)).then((v) => setD({ id, v })).catch((e) => setError(errorText(e)));
  }
  const v = d && d.id === id ? d.v : null;

  async function act(kind: 'approve' | 'reject' | 'delete') {
    if (!id || !v) return;
    if (kind === 'reject' && reason.trim().length < 5) return setError('Give a reason the person can act on (at least 5 characters).');
    setBusy(kind); setError(null);
    try {
      if (kind === 'approve') await run((t) => verificationApi.approve(t, id));
      else if (kind === 'reject') await run((t) => verificationApi.reject(t, id, reason.trim()));
      else await run((t) => verificationApi.deleteReviewDocs(t, id));
      onDone(kind === 'approve' ? `${v.name} is now verified.` : kind === 'reject' ? `${v.name} was told what to fix.` : 'Photos deleted.');
    } catch (e) { setError(errorText(e)); } finally { setBusy(null); }
  }
  const pending = v?.status === 'pending';

  return (
    <Sheet open={Boolean(id)} onOpenChange={(o) => !o && !busy && onClose()} size="lg" title={v ? v.name : 'Review'} description={v ? `${KIND_TITLE[v.kind]} · ${v.email}${v.phone ? ` · ${v.phone}` : ''}` : undefined}
      footer={v ? (pending ? (rejecting ? <div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setRejecting(false)}>Back</Button><Button variant="danger" className="flex-1" loading={busy === 'reject'} onClick={() => void act('reject')}>Send rejection</Button></div> : <div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setRejecting(true)}>Reject</Button><Button className="flex-1" loading={busy === 'approve'} onClick={() => void act('approve')}><BadgeCheck className="size-4" aria-hidden="true" />Approve</Button></div>) : (!v.docsDeleted ? <Button variant="outline" className="w-full" loading={busy === 'delete'} onClick={() => void act('delete')}><Trash2 className="size-4" aria-hidden="true" />Delete photos now</Button> : undefined)) : undefined}>
      {!v ? (error ? <p role="alert" className="text-sm text-danger">{error}</p> : <Skeleton className="h-64 rounded-card" />) : (
        <div className="space-y-5">
          {v.docsDeleted ? <p className="rounded-card bg-soft px-4 py-3 text-sm text-muted-foreground">The photos for this request were deleted. Only the decision is kept.</p> : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Shot title={ID_LABEL[v.idType]} url={v.idUrl} />
              <Shot title="Live selfie" url={v.selfieUrl} />
              {v.extraUrl ? <Shot title="CAC certificate" url={v.extraUrl} /> : null}
            </div>
          )}
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted-foreground">Sent</dt><dd>{formatDate(v.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</dd></div>
            <div><dt className="text-muted-foreground">Agreed to privacy notice</dt><dd>{formatDate(v.consentAt, { day: 'numeric', month: 'short' })}</dd></div>
            {v.business ? <div><dt className="text-muted-foreground">Store</dt><dd>{v.business.storeName} (@{v.business.username}) · {v.business.status}</dd></div> : null}
            <div><dt className="text-muted-foreground">Earlier attempts</dt><dd>{v.earlier}</dd></div>
          </dl>
          {v.details ? <div className="space-y-1 text-sm"><p className="text-muted-foreground">Address / office details</p><p className="whitespace-pre-line">{v.details}</p></div> : null}
          {v.status === 'rejected' && v.rejectionReason ? <p className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">Rejected: {v.rejectionReason}</p> : null}
          {v.purgeAt && !v.docsDeleted ? <p className="text-xs text-muted-foreground">Photos are deleted automatically on {formatDate(v.purgeAt)}.</p> : null}
          {rejecting ? <Field label="Reason (the person sees this)">{(a) => <Textarea id={a.id} rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="The ID photo is blurry. Retake it in good light." />}</Field> : null}
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
        </div>
      )}
    </Sheet>
  );
}

function Shot({ title, url }: { title: string; url: string | null }) {
  return (
    <figure className="space-y-1.5">
      <figcaption className="text-xs font-medium text-muted-foreground">{title}</figcaption>
      {url ? (
        <a href={url} target="_blank" rel="noreferrer noopener" className="block overflow-hidden rounded-card bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={title} className="aspect-[4/3] w-full object-contain" referrerPolicy="no-referrer" />
        </a>
      ) : <div className="grid aspect-[4/3] place-items-center rounded-card bg-muted text-sm text-muted-foreground">Not available</div>}
    </figure>
  );
}
