'use client';

import { Search } from 'lucide-react';
import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Switch } from '@/components/ui/Switch';
import { useInView } from '@/hooks/use-in-view';
import { formatDate, formatNaira } from '@/lib/format';
import { adminRefundsApi } from '../api';
import { RefundStatusBadge } from '../components/OrderStatus';
import { errorText, useAuthedApi } from '../hooks/use-api';
import { usePaged } from '../hooks/use-paged';
import type { AdminRefund, OrderDetail } from '../types';

const QUEUES = [
  { key: 'needs_decision', label: 'Needs a decision' },
  { key: 'open', label: 'In progress' },
  { key: 'history', label: 'History' },
] as const;

function DecisionSheet({ refund, onClose, onDone }: { refund: AdminRefund | null; onClose: () => void; onDone: (msg: string) => Promise<void> }) {
  const { run } = useAuthedApi();
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [restock, setRestock] = useState(false);
  const [mode, setMode] = useState<'idle' | 'reject'>('idle');
  const [busy, setBusy] = useState<'approve' | 'reject' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const decidable = refund && ['requested', 'escalated', 'failed'].includes(refund.status);

  async function go(kind: 'approve' | 'reject') {
    if (!refund) return;
    setError(null);
    if (kind === 'reject' && reason.trim().length < 5) return setError('Give the buyer a reason.');
    setBusy(kind);
    try {
      await run((t) => adminRefundsApi.decide(t, refund.id, kind === 'approve' ? { approve: true, restock, ...(note.trim() ? { note: note.trim() } : {}) } : { approve: false, reason: reason.trim() }));
      setReason(''); setNote(''); setMode('idle');
      await onDone(kind === 'approve' ? `Refund of ${formatNaira(refund.amountKobo)} approved.` : 'Refund declined. The buyer can see your reason.');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Sheet open={Boolean(refund)} onOpenChange={(o) => !o && !busy && onClose()} title={refund ? `Refund for ${refund.orderNumber}` : 'Refund'} size="md">
      {refund ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between"><p className="text-2xl font-bold tabular-nums">{formatNaira(refund.amountKobo)}</p><RefundStatusBadge status={refund.status} /></div>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Store</dt><dd>{refund.storeName}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Buyer</dt><dd className="truncate">{refund.buyerEmail}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Asked</dt><dd>{formatDate(refund.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Source</dt><dd className="capitalize">{refund.source}</dd></div>
          </dl>
          <p className="text-sm text-muted-foreground">{refund.items.map((i) => `${i.quantity} × ${i.title}`).join(', ')}</p>
          <blockquote className="rounded-card bg-soft px-3 py-2 text-sm">&ldquo;{refund.reason}&rdquo;</blockquote>
          {refund.decisionNote ? <p className="text-sm"><span className="font-medium">{refund.decidedRole === 'seller' ? 'Seller said: ' : 'Note: '}</span>{refund.decisionNote}</p> : null}
          {refund.escalationNote ? <p className="text-sm"><span className="font-medium">Buyer said: </span>{refund.escalationNote}</p> : null}
          {refund.failureReason ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{refund.failureReason}</p> : null}
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
          {decidable ? (
            mode === 'reject' ? (
              <div className="space-y-2">
                <Field label="Reason the buyer will see">{(a) => <Textarea id={a.id} rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
                <div className="flex gap-2"><Button variant="danger" loading={busy === 'reject'} onClick={() => void go('reject')}>Decline refund</Button><Button variant="ghost" onClick={() => setMode('idle')}>Back</Button></div>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="flex items-center justify-between gap-3 rounded-card bg-soft px-3 py-2 text-sm"><span>Put the items back in stock</span><Switch checked={restock} onCheckedChange={setRestock} aria-label="Put the items back in stock" /></label>
                <Field label="Note (optional)">{(a) => <Input id={a.id} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
                <div className="grid grid-cols-2 gap-2">
                  <Button loading={busy === 'approve'} onClick={() => void go('approve')}>{refund.status === 'failed' ? 'Retry refund' : 'Approve'}</Button>
                  {refund.status !== 'failed' ? <Button variant="outline" onClick={() => setMode('reject')}>Decline</Button> : null}
                </div>
              </div>
            )
          ) : null}
        </div>
      ) : null}
    </Sheet>
  );
}

/** Refund direct: look an order up by its number and refund everything left on it. For when something went wrong outside the normal flow. */
function DirectRefund({ onDone }: { onDone: (msg: string) => Promise<void> }) {
  const { run } = useAuthedApi();
  const [number, setNumber] = useState('');
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [reason, setReason] = useState('');
  const [restock, setRestock] = useState(false);
  const [busy, setBusy] = useState<'find' | 'refund' | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function find() {
    setError(null);
    setOrder(null);
    setBusy('find');
    try {
      setOrder(await run((t) => adminRefundsApi.lookup(t, number.trim())));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }
  async function refund() {
    if (!order) return;
    if (reason.trim().length < 5) return setError('Write the reason (it is saved in the audit log).');
    setBusy('refund');
    setError(null);
    try {
      await run((t) => adminRefundsApi.direct(t, order.id, { reason: reason.trim(), restock }));
      setOrder(null); setNumber(''); setReason('');
      await onDone(`Refund started for ${order.orderNumber}.`);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }
  const left = order ? order.totalKobo - order.refundedKobo : 0;

  return (
    <Card className="space-y-3 p-4 sm:p-5">
      <h2 className="font-semibold">Refund an order directly</h2>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (number.trim().length >= 4) void find(); }}>
        <div className="relative flex-1"><Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input aria-label="Order number" placeholder="QV-XXXXXXXX" className="rounded-full pl-10 uppercase" value={number} onChange={(e) => setNumber(e.target.value)} /></div>
        <Button type="submit" variant="soft" loading={busy === 'find'}>Find</Button>
      </form>
      {order ? (
        <div className="space-y-3 rounded-card bg-soft p-3 text-sm">
          <p><span className="font-semibold">{order.orderNumber}</span> · {order.storeName} · {order.contact.email}</p>
          <p>Total {formatNaira(order.totalKobo)}{order.refundedKobo ? ` · already refunded ${formatNaira(order.refundedKobo)}` : ''}. <span className="font-medium">Refunding everything left: {formatNaira(left)}</span></p>
          <Field label="Reason (audited)">{(a) => <Input id={a.id} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
          <label className="flex items-center justify-between gap-3"><span>Put the items back in stock</span><Switch checked={restock} onCheckedChange={setRestock} aria-label="Put the items back in stock" /></label>
          <Button variant="danger" loading={busy === 'refund'} disabled={left <= 0} onClick={() => void refund()}>Refund {formatNaira(left)}</Button>
        </div>
      ) : null}
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
    </Card>
  );
}

/** Admin refund queue: what needs a decision, what is on its way, and history. */
export function AdminRefunds() {
  const { run, signedIn } = useAuthedApi();
  const [queue, setQueue] = useState<(typeof QUEUES)[number]['key']>('needs_decision');
  const [open, setOpen] = useState<AdminRefund | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const list = usePaged<AdminRefund>((cursor) => run((t) => adminRefundsApi.list(t, queue, cursor)), queue, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore);
  const finished = async (msg: string) => { setOpen(null); setDone(msg); await list.refresh(); };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><h1 className="text-2xl font-bold tracking-tight">Refunds</h1><p className="text-sm text-muted-foreground">Escalated requests and refunds that failed to start wait here for you.</p></div>
      {done ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{done}</p> : null}
      <div className="space-y-4">
        <div role="group" aria-label="Queue" className="flex gap-2 overflow-x-auto">{QUEUES.map((q) => <Chip key={q.key} selected={queue === q.key} onClick={() => setQueue(q.key)}>{q.label}</Chip>)}</div>
        {list.error ? (
          <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        ) : list.loading && !list.items.length ? (
          <div className="space-y-3" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-card" />)}</div>
        ) : !list.items.length ? (
          <p className="py-12 text-center text-sm text-muted-foreground">{queue === 'needs_decision' ? 'All caught up. Nothing needs a decision.' : 'Nothing here.'}</p>
        ) : (
          <ul className="space-y-3">
            {list.items.map((r) => (
              <li key={r.id} className="rounded-card border border-border/60 bg-card shadow-card">
                <button type="button" onClick={() => setOpen(r)} className="flex w-full items-center gap-3 rounded-card px-4 py-3 text-left hover:bg-muted/60">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2"><span className="font-mono text-xs font-semibold">{r.orderNumber}</span><RefundStatusBadge status={r.status} /></span>
                    <span className="block truncate text-sm">{r.reason}</span>
                    <span className="block truncate text-xs text-muted-foreground">{r.storeName} · {r.buyerEmail} · {formatDate(r.createdAt)}</span>
                  </span>
                  <span className="font-semibold tabular-nums">{formatNaira(r.amountKobo)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div ref={sentinel} aria-hidden="true" />
        {list.more ? <Skeleton className="h-16 rounded-card" /> : null}
      </div>
      <DirectRefund onDone={finished} />
      <DecisionSheet refund={open} onClose={() => setOpen(null)} onDone={finished} />
    </div>
  );
}
