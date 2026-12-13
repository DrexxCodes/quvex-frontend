'use client';

import { Flag } from 'lucide-react';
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
import { EvidenceSheet } from '@/features/chat';
import { moderationApi } from '../api';
import { REASON_LABEL, TARGET_LABEL } from '../constants';
import type { ReportRow, TargetType } from '../types';

const STATUSES = [{ id: 'open', label: 'Open' }, { id: 'actioned', label: 'Actioned' }, { id: 'dismissed', label: 'Dismissed' }] as const;
const TARGETS: Array<{ id: TargetType | ''; label: string }> = [{ id: '', label: 'Everything' }, { id: 'product', label: 'Products' }, { id: 'lodge', label: 'Lodges' }, { id: 'roommate_post', label: 'Roommate posts' }, { id: 'seller', label: 'Stores' }, { id: 'chat_user', label: 'Chat users' }, { id: 'chat_room', label: 'Chat rooms' }];

/** One queue for every report. Dismiss, or take the thing down with a reason its owner will read. Acting closes every open report on the same item. */
export function ReportsAdmin() {
  const { run, signedIn } = useAuthedApi();
  const [status, setStatus] = useState<(typeof STATUSES)[number]['id']>('open');
  const [target, setTarget] = useState<TargetType | ''>('');
  const [acting, setActing] = useState<{ r: ReportRow; action: 'dismiss' | 'takedown' } | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [evidence, setEvidence] = useState<string | null>(null);
  const load = useCallback((cursor: string | null) => run((t) => moderationApi.reports(t, { status, targetType: target, cursor })), [run, status, target]);
  const list = usePaged<ReportRow>(load, `${status}|${target}`, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-sm text-muted-foreground">Products, lodges, roommate posts and stores that people have reported.</p>
      </div>
      <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Status">{STATUSES.map((s) => <Chip key={s.id} selected={status === s.id} onClick={() => setStatus(s.id)}>{s.label}</Chip>)}</div>
      <div className="flex gap-2 overflow-x-auto" role="group" aria-label="What was reported">{TARGETS.map((s) => <Chip key={s.id || 'all'} selected={target === s.id} onClick={() => setTarget(s.id)}>{s.label}</Chip>)}</div>
      {done ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{done}</p> : null}
      <Card className="p-2 sm:p-3">
        {list.error ? (
          <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        ) : list.loading && !list.items.length ? (
          <div className="space-y-3 p-2" aria-busy="true"><Skeleton className="h-20 rounded-card" /><Skeleton className="h-20 rounded-card" /></div>
        ) : !list.items.length ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><Flag className="size-6" aria-hidden="true" /></span>
            <p className="font-medium">{status === 'open' ? 'No open reports' : 'Nothing here'}</p>
          </div>
        ) : (
          <ul className="divide-y divide-border/60">
            {list.items.map((r) => (
              <li key={r.id} className="space-y-2 px-2 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="danger">{REASON_LABEL[r.reason] ?? r.reason}</Badge>
                  <Badge tone="neutral">{TARGET_LABEL[r.targetType]}</Badge>
                  {r.openOnTarget > 1 && r.status === 'open' ? <Badge tone="warning">{r.openOnTarget} reports on this</Badge> : null}
                  {r.status !== 'open' ? <Badge tone={r.status === 'actioned' ? 'success' : 'neutral'}>{r.status === 'actioned' ? 'Actioned' : 'Dismissed'}</Badge> : null}
                  <span className="text-xs text-muted-foreground">{formatDate(r.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
                </div>
                <p className="text-sm font-medium">{r.targetLabel ?? 'Deleted item'}{r.targetStatus ? <span className="font-normal text-muted-foreground"> · {r.targetStatus.replace('_', ' ')}</span> : null}{r.ownerLabel ? <span className="font-normal text-muted-foreground"> · {r.ownerLabel}</span> : null}</p>
                {r.details ? <p className="text-sm text-muted-foreground">“{r.details}”</p> : null}
                <p className="text-xs text-muted-foreground">Reported by {r.reporterEmail ?? 'unknown'}{r.handledNote ? ` · Note: ${r.handledNote}` : ''}</p>
                {r.status === 'open' ? (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => setActing({ r, action: 'dismiss' })}>Dismiss</Button>
                    {r.targetType === 'seller' || r.targetType === 'chat_user'
                      ? <Button size="sm" variant="outline" onClick={() => setActing({ r, action: 'takedown' })}>Mark as actioned</Button>
                      : <Button size="sm" variant="danger" disabled={!r.targetLabel} onClick={() => setActing({ r, action: 'takedown' })}>Take down</Button>}
                    {r.targetType === 'seller' ? <a href="/admin/businesses" className="tap inline-flex items-center px-2 text-sm font-medium text-primary underline">Go to Businesses</a> : null}
                    {r.targetType === 'chat_user' ? <a href="/admin/users" className="tap inline-flex items-center px-2 text-sm font-medium text-primary underline">Go to Users</a> : null}
                  </div>
                ) : null}
                {r.targetType === 'chat_user' || r.targetType === 'chat_room' ? <Button size="sm" variant="soft" onClick={() => setEvidence(r.id)}>View chat</Button> : null}
              </li>
            ))}
          </ul>
        )}
        <div ref={sentinel} aria-hidden="true" />
      </Card>
      <EvidenceSheet reportId={evidence} onClose={() => setEvidence(null)} />
      <HandleSheet acting={acting} onClose={() => setActing(null)} onDone={(m) => { setDone(m); setActing(null); void list.refresh(); }} />
    </div>
  );
}

function HandleSheet({ acting, onClose, onDone }: { acting: { r: ReportRow; action: 'dismiss' | 'takedown' } | null; onClose: () => void; onDone: (m: string) => void }) {
  const { run } = useAuthedApi();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seen, setSeen] = useState<string | null>(null);
  const key = acting ? `${acting.r.id}:${acting.action}` : null;
  if (key !== seen) { setSeen(key); setNote(''); setError(null); }

  const r = acting?.r;
  const take = acting?.action === 'takedown';
  const store = r?.targetType === 'seller' || r?.targetType === 'chat_user';
  async function submit() {
    if (!acting) return;
    if (take && !store && note.trim().length < 3) return setError('Give a reason (at least 3 characters). The owner reads it.');
    setBusy(true); setError(null);
    try {
      const res = await run((t) => moderationApi.handleReport(t, acting.r.id, { action: acting.action, ...(note.trim() ? { note: note.trim() } : store && take ? { note: 'Handled' } : {}) }));
      onDone(!take ? `Dismissed. ${res.closed} report${res.closed === 1 ? '' : 's'} closed.` : res.tookDown ? `Taken down. ${res.closed} report${res.closed === 1 ? '' : 's'} closed and the owner was told.` : `Marked as actioned. ${res.closed} report${res.closed === 1 ? '' : 's'} closed.`);
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  return (
    <Sheet open={Boolean(acting)} onOpenChange={(o) => !o && !busy && onClose()} size="sm" title={!r ? 'Report' : !take ? 'Dismiss report' : store ? 'Mark as actioned' : `Take down this ${TARGET_LABEL[r.targetType].toLowerCase()}`} description={r?.targetLabel ?? undefined}
      footer={<div className="flex gap-3"><Button variant="outline" className="flex-1" disabled={busy} onClick={onClose}>Cancel</Button><Button variant={take && !store ? 'danger' : 'primary'} className="flex-1" loading={busy} onClick={() => void submit()}>{!take ? 'Dismiss' : store ? 'Mark actioned' : 'Take down'}</Button></div>}>
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          {!take ? 'Nothing is changed. Every open report on this item is closed.' : store ? 'This only closes the reports. To act on the store or person, use Businesses or Users.' : 'It is hidden from shoppers at once and its owner is told why. Every open report on this item is closed.'}
        </p>
        <Field label={take && !store ? 'Reason (the owner sees this)' : 'Note (optional)'}>{(a) => <Textarea id={a.id} rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
        {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
      </div>
    </Sheet>
  );
}
