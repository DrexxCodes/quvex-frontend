'use client';

import { ArrowLeft, CheckCircle2, Info, MessageSquareWarning, ShieldCheck, Undo2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { StateCard } from '@/features/catalog/components/StateCard';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { formatDate, formatNaira } from '@/lib/format';
import { lodgeApi } from '../api';
import type { Booking } from '../types';
import { OrderReview } from '@/features/reviews/components/OrderReview';
import { ReviewPrompt } from '@/features/reviews/components/ReviewPrompt';
import { BookingHeader } from './BookingHeader';
import { BookingStatus } from './BookingStatus';
import { BookingTimeline, roleLabel } from './BookingTimeline';
import { DisputeSheet } from './DisputeSheet';
import { PartyCard } from './PartyCard';
import { PriceBreakdown } from './PriceBreakdown';
import { ResolveSheet } from './ResolveSheet';

const when = (iso: string) => formatDate(iso, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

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
    <div className="mx-auto max-w-3xl space-y-5 lg:max-w-6xl">
      <Link href={backHref} className="tap inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden="true" />{backLabel}</Link>

      <BookingHeader b={b} />

      {notice ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{notice}</p> : null}
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}

      {/* One column on phones (status, actions, money, people, timeline). On large screens the money and people sit in a sticky right column. */}
      <div className="space-y-5 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-6 lg:gap-y-5 lg:space-y-0">
      <div className="min-w-0 space-y-5">
      <BookingStatus b={b} />

      {(b.can.confirm || b.can.openDispute || b.can.addNote || b.can.withdrawDispute || b.can.resolve || b.can.retryRefund) ? (
        <Card className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {b.can.confirm ? <Button size="lg" className="w-full sm:w-auto" onClick={() => setSheet('confirm')}><CheckCircle2 className="size-5" aria-hidden="true" />Confirm I got value</Button> : null}
            {b.can.resolve ? <Button size="lg" className="w-full sm:w-auto" onClick={() => setSheet('resolve')}><ShieldCheck className="size-5" aria-hidden="true" />Decide dispute</Button> : null}
            {b.can.openDispute ? <Button size="lg" variant="outline" className="w-full sm:w-auto" onClick={() => setSheet('dispute')}>Open a dispute</Button> : null}
            {b.can.addNote ? <Button size="lg" variant="outline" className="w-full sm:w-auto" onClick={() => setSheet('note')}>Add a note</Button> : null}
            {b.can.withdrawDispute ? <Button size="lg" variant="ghost" className="w-full sm:w-auto" loading={busy === 'withdraw'} onClick={() => void act('withdraw', (t) => lodgeApi.withdraw(t, id), 'Dispute withdrawn. The money is held again.')}>Withdraw dispute</Button> : null}
            {b.can.retryRefund ? <Button size="lg" variant="outline" className="w-full sm:w-auto" loading={busy === 'retry'} onClick={() => void act('retry', (t) => lodgeApi.retryRefund(t, id), 'Refund sent to Paystack again.')}><Undo2 className="size-5" aria-hidden="true" />Retry refund</Button> : null}
          </div>
          {b.can.confirm ? <p className="flex items-start gap-2 rounded-card bg-soft px-3 py-2 text-xs text-muted-foreground"><Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />Only confirm after you have visited the lodge. Confirming pays the agent and cannot be undone.</p> : null}
        </Card>
      ) : null}

      {b.can.review ? (
        <ReviewPrompt target={{ kind: 'lodge', id: b.id }} who={b.agent.storeName} access={{ token }} onDone={async () => { await load(); setNotice('Thanks for your review!'); }} />
      ) : b.review ? (
        <OrderReview review={b.review} viewer={b.party} edit={isBuyer ? { target: { kind: 'lodge', id: b.id }, access: { token }, onChanged: async () => { await load(); setNotice('Your review was updated.'); } } : undefined} />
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

      </div>

      <aside className="space-y-5 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <Card className="space-y-3">
          <h2 className="font-semibold tracking-tight">Money</h2>
          <PriceBreakdown rent={b.amounts.annualRentKobo} caution={b.amounts.cautionFeeKobo} agency={b.amounts.agencyFeeKobo} service={b.amounts.serviceFeeKobo} total={b.amounts.totalKobo} />
          {!isBuyer && b.platformFeeKobo !== undefined ? <dl className="space-y-1 border-t border-border pt-2 text-sm"><div className="flex justify-between"><dt className="text-muted-foreground">Platform fee</dt><dd className="tabular-nums">−{formatNaira(b.platformFeeKobo)}</dd></div><div className="flex justify-between font-medium"><dt>Agent receives</dt><dd className="tabular-nums">{formatNaira(b.sellerNetKobo ?? 0)}</dd></div></dl> : null}
          {b.refundedKobo > 0 ? <p className="rounded-card bg-purple-soft px-3 py-2 text-sm text-purple">Refunded to the student: {formatNaira(b.refundedKobo)} · {b.refundStatus === 'done' ? 'sent' : b.refundStatus === 'failed' ? 'could not be sent yet' : 'on its way'}</p> : null}
          {b.refundFailure ? <p className="text-xs text-danger">Paystack said: {b.refundFailure}</p> : null}
        </Card>
        <PartyCard b={b} paid={paid} />
      </aside>

      <div className="min-w-0 lg:col-start-1 lg:row-start-2"><BookingTimeline events={b.events} /></div>
      </div>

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
