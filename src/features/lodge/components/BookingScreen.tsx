'use client';

import { ArrowLeft, CheckCircle2, MessageSquareWarning, Phone, ShieldCheck, Undo2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { StateCard } from '@/features/catalog/components/StateCard';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { formatDate, formatNaira } from '@/lib/format';
import { lodgeApi } from '../api';
import type { Booking } from '../types';
import { DisputeSheet } from './DisputeSheet';
import { EscrowBadge } from './EscrowBadge';
import { PriceBreakdown } from './PriceBreakdown';
import { ResolveSheet } from './ResolveSheet';

const when = (iso: string) => formatDate(iso, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const roleLabel = (r: string | null) => (r === 'buyer' ? 'Student' : r === 'seller' ? 'Agent' : r === 'admin' ? 'Quvex' : 'System');

/** One booking, for whoever is looking (student, agent or admin). What they can do comes from the server (`can`), never guessed here. */
export function BookingScreen({ id, backHref, backLabel }: { id: string; backHref: string; backLabel: string }) {
  const { run, token, ready, signedIn, userId } = useAuthedApi();
  const [b, setB] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'confirm' | 'dispute' | 'note' | 'resolve' | null>(null);

  const load = useCallback(() => run((t) => lodgeApi.booking(t, id)).then((x) => { setB(x); setError(null); }).catch((e) => setError(errorText(e))), [run, id]);
  useEffect(() => { if (ready && signedIn) void load(); }, [ready, signedIn, load]);
  useEffect(() => {
    if (!b || !['processing'].includes(b.refundStatus)) return;
    const t = setInterval(() => void load(), 15000);
    return () => clearInterval(t);
  }, [b, load]);

  const done = (x: Booking, text?: string) => { setB(x); setSheet(null); if (text) setNotice(text); };
  async function act(name: string, fn: (t: string) => Promise<Booking>, text: string) {
    setBusy(name); setError(null);
    try { done(await run(fn), text); } catch (e) { setError(errorText(e)); setSheet(null); void load(); } finally { setBusy(null); }
  }
  const freshToken = () => run((t) => Promise.resolve(t));

  if (error && !b) return <div className="mx-auto max-w-xl py-10"><StateCard icon={MessageSquareWarning} title="Could not open this booking" body={error} action={<Button variant="outline" onClick={() => window.location.assign(backHref)}>{backLabel}</Button>} /></div>;
  if (!b) return <div className="mx-auto max-w-3xl space-y-4" aria-busy="true"><Skeleton className="h-28 rounded-card" /><Skeleton className="h-64 rounded-card" /></div>;

  const isBuyer = b.party === 'buyer';
  const paid = !['pending_payment', 'cancelled'].includes(b.status);
  const d = b.dispute;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link href={backHref} className="tap inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden="true" />{backLabel}</Link>

      <Card className="flex gap-4">
        <span className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-muted">{b.coverUrl ? <Image src={b.coverUrl} alt="" fill sizes="80px" className="object-cover" /> : null}</span>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2"><EscrowBadge status={b.status} />{b.refundStatus === 'failed' && b.party === 'admin' ? <Badge tone="danger">Refund failed</Badge> : null}</div>
          <h1 className="truncate text-xl font-bold tracking-tight">{b.title}</h1>
          <p className="truncate text-sm text-muted-foreground">{b.number} · {b.listing.location}</p>
          <p className="text-lg font-bold tabular-nums">{formatNaira(b.totalKobo)}</p>
        </div>
      </Card>

      {notice ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{notice}</p> : null}
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}

      <StatusBanner b={b} />

      {(b.can.confirm || b.can.openDispute || b.can.addNote || b.can.withdrawDispute || b.can.resolve || b.can.retryRefund) ? (
        <Card className="space-y-3">
          <div className="flex flex-wrap gap-3">
            {b.can.confirm ? <Button size="lg" onClick={() => setSheet('confirm')}><CheckCircle2 className="size-5" aria-hidden="true" />Confirm I got value</Button> : null}
            {b.can.resolve ? <Button size="lg" onClick={() => setSheet('resolve')}><ShieldCheck className="size-5" aria-hidden="true" />Decide dispute</Button> : null}
            {b.can.openDispute ? <Button size="lg" variant="outline" onClick={() => setSheet('dispute')}>Open a dispute</Button> : null}
            {b.can.addNote ? <Button size="lg" variant="outline" onClick={() => setSheet('note')}>Add a note</Button> : null}
            {b.can.withdrawDispute ? <Button size="lg" variant="ghost" loading={busy === 'withdraw'} onClick={() => void act('withdraw', (t) => lodgeApi.withdraw(t, id), 'Dispute withdrawn. The money is held again.')}>Withdraw dispute</Button> : null}
            {b.can.retryRefund ? <Button size="lg" variant="outline" loading={busy === 'retry'} onClick={() => void act('retry', (t) => lodgeApi.retryRefund(t, id), 'Refund sent to Paystack again.')}><Undo2 className="size-5" aria-hidden="true" />Retry refund</Button> : null}
          </div>
          {b.can.confirm ? <p className="text-xs text-muted-foreground">Only confirm after you have visited the lodge. Confirming pays the agent and cannot be undone.</p> : null}
        </Card>
      ) : null}

      {d ? (
        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-2"><h2 className="font-semibold tracking-tight">Dispute</h2><Badge tone={d.status === 'open' ? 'danger' : 'neutral'}>{d.status === 'open' ? 'Open' : d.status === 'resolved' ? 'Decided' : 'Withdrawn'}</Badge></div>
          <ul className="space-y-3">
            {d.messages.map((m) => (
              <li key={m.id} className={`rounded-card p-3 text-sm ${m.authorRole === 'admin' ? 'bg-primary-soft/50' : 'bg-soft'}`}>
                <p className="mb-1 flex justify-between gap-2 text-xs text-muted-foreground"><span className="font-medium text-foreground">{roleLabel(m.authorRole)}</span><span>{when(m.createdAt)}</span></p>
                <p className="whitespace-pre-line">{m.body}</p>
                {m.photos.length ? <div className="mt-2 flex flex-wrap gap-2">{m.photos.map((u) => <a key={u} href={u} target="_blank" rel="noreferrer" className="relative size-20 overflow-hidden rounded-xl bg-muted"><Image src={u} alt="Evidence photo" fill sizes="80px" className="object-cover" /></a>)}</div> : null}
              </li>
            ))}
          </ul>
          {d.status === 'resolved' ? (
            <div className="rounded-card border border-border p-3 text-sm"><p className="font-medium">{d.outcome === 'release' ? 'Quvex paid the agent' : d.outcome === 'refund' ? 'Quvex refunded the student in full' : `Quvex refunded ${formatNaira(d.refundKobo)} and paid the rest to the agent`}</p>{d.resolutionNote ? <p className="mt-1 text-muted-foreground">“{d.resolutionNote}”</p> : null}</div>
          ) : null}
        </Card>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="font-semibold tracking-tight">Money</h2>
          <PriceBreakdown rent={b.amounts.annualRentKobo} caution={b.amounts.cautionFeeKobo} agency={b.amounts.agencyFeeKobo} service={b.amounts.serviceFeeKobo} total={b.amounts.totalKobo} />
          {!isBuyer && b.platformFeeKobo !== undefined ? <dl className="space-y-1 border-t border-border pt-2 text-sm"><div className="flex justify-between"><dt className="text-muted-foreground">Platform fee</dt><dd className="tabular-nums">−{formatNaira(b.platformFeeKobo)}</dd></div><div className="flex justify-between font-medium"><dt>Agent receives</dt><dd className="tabular-nums">{formatNaira(b.sellerNetKobo ?? 0)}</dd></div></dl> : null}
          {b.refundedKobo > 0 ? <p className="rounded-card bg-purple-soft px-3 py-2 text-sm text-purple">Refunded to the student: {formatNaira(b.refundedKobo)} · {b.refundStatus === 'done' ? 'sent' : b.refundStatus === 'failed' ? 'could not be sent yet' : 'on its way'}</p> : null}
          {b.refundFailure ? <p className="text-xs text-danger">Paystack said: {b.refundFailure}</p> : null}
        </Card>

        <Card className="space-y-3">
          <h2 className="font-semibold tracking-tight">{isBuyer ? 'The agent' : 'The student'}</h2>
          {isBuyer ? (
            <div className="space-y-1 text-sm"><p className="flex flex-wrap items-center gap-2 font-medium">{b.agent.storeName}<VerifiedBadge kind={b.agent.badge} compact /></p><p className="text-muted-foreground">@{b.agent.username}</p>
              {paid && b.agent.phone ? <div className="flex flex-wrap gap-2 pt-2"><a className="tap inline-flex items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground" href={`tel:${b.agent.phone}`}><Phone className="size-4" aria-hidden="true" />Call</a>{b.agent.whatsapp ? <a className="tap inline-flex items-center rounded-full bg-muted px-4 text-sm font-medium" href={`https://wa.me/${b.agent.whatsapp.replace(/\D/g, '').replace(/^0/, '234')}`} target="_blank" rel="noreferrer">WhatsApp</a> : null}</div> : <p className="pt-1 text-muted-foreground">Contact details appear once your payment is in escrow.</p>}
            </div>
          ) : (
            <div className="space-y-1 text-sm"><p className="font-medium">{b.buyer.name}</p><p className="text-muted-foreground">{b.buyer.email}</p><a className="tap inline-flex items-center gap-2 pt-1 font-medium text-primary" href={`tel:${b.buyer.phone}`}><Phone className="size-4" aria-hidden="true" />{b.buyer.phone}</a>{b.party === 'admin' ? <p className="pt-2 text-muted-foreground">Agent: {b.agent.storeName} · {b.agent.phone ?? 'no phone'}</p> : null}</div>
          )}
        </Card>
      </div>

      <Card className="space-y-3">
        <h2 className="font-semibold tracking-tight">Timeline</h2>
        <ol className="space-y-3 border-l-2 border-border pl-4">
          {[...b.events].reverse().map((e) => (
            <li key={e.id} className="relative text-sm"><span className="absolute -left-[1.4rem] top-1.5 size-2.5 rounded-full bg-primary" aria-hidden="true" /><p>{e.message}</p><p className="text-xs text-muted-foreground">{roleLabel(e.actorRole)} · {when(e.createdAt)}</p></li>
          ))}
        </ol>
      </Card>

      <Sheet open={sheet === 'confirm'} onOpenChange={(o) => !o && !busy && setSheet(null)} title="Confirm you got value?" description={`${formatNaira(b.totalKobo)} will be released to ${b.agent.storeName}.`}
        footer={<div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setSheet(null)}>Not yet</Button><Button className="flex-1" loading={busy === 'confirm'} onClick={() => void act('confirm', (t) => lodgeApi.confirm(t, id), 'Thank you. The agent has been paid.')}>Yes, release it</Button></div>}>
        <p className="text-sm text-muted-foreground">Confirm only if you have visited the lodge and it matches the listing. After this, the money cannot be returned through Quvex.</p>
      </Sheet>

      <DisputeSheet mode="open" open={sheet === 'dispute'} userId={userId} onClose={() => setSheet(null)} onSubmit={({ text, photos }) => run((t) => lodgeApi.dispute(t, id, { reason: text, photos }))} onDone={(x) => done(x, 'Dispute opened. The money is frozen until Quvex decides.')} />
      <DisputeSheet mode="note" open={sheet === 'note'} userId={userId} onClose={() => setSheet(null)} onSubmit={({ text, photos }) => run((t) => lodgeApi.note(t, id, { body: text, photos }))} onDone={(x) => done(x, 'Note added.')} />
      {b.can.resolve && token ? <ResolveSheet booking={b} token={freshToken} open={sheet === 'resolve'} onClose={() => setSheet(null)} onDone={(x) => done(x, 'Decision recorded.')} /> : null}
    </div>
  );
}

function StatusBanner({ b }: { b: Booking }) {
  const buyer = b.party === 'buyer';
  const text: Record<string, string> = {
    pending_payment: 'Waiting for the payment to be confirmed.',
    held: buyer
      ? `Your money is safe in escrow. Visit the lodge, then confirm. ${b.releaseAt ? `If you do nothing it is released to the agent on ${formatDate(b.releaseAt)}.` : ''}`
      : `The student has paid. The money is in escrow${b.releaseAt ? ` and is released to you on ${formatDate(b.releaseAt)} unless a dispute is opened` : ''}.`,
    disputed: 'A dispute is open. The money is frozen and Quvex will decide. Add notes and photos to help.',
    released: b.resolution === 'admin_partial_refund' ? 'Quvex decided a split. See the money below.' : buyer ? 'Completed. The agent has been paid.' : 'Released. The money is in your wallet and follows your normal hold period.',
    refunded: buyer ? 'You were refunded in full.' : 'Quvex refunded the student in full.',
    cancelled: 'This booking was cancelled. No money was taken.',
  };
  const tone = b.status === 'disputed' ? 'bg-danger-soft text-danger' : b.status === 'released' ? 'bg-success-soft text-success' : b.status === 'held' ? 'bg-info-soft text-info' : 'bg-soft text-muted-foreground';
  return <p role="status" className={`rounded-card px-4 py-3 text-sm ${tone}`}>{text[b.status]}</p>;
}
