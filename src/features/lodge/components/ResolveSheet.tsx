'use client';

import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { errorText } from '@/features/orders/hooks/use-api';
import { formatNaira, koboToNairaText, nairaToKobo } from '@/lib/format';
import { lodgeApi } from '../api';
import type { Booking, Outcome } from '../types';

const OUTCOMES: Array<{ id: Outcome; label: string; hint: string }> = [
  { id: 'release', label: 'Pay the agent', hint: 'The room is as described. The agent gets the money.' },
  { id: 'partial_refund', label: 'Split', hint: 'Return part to the student, the agent keeps the rest.' },
  { id: 'refund', label: 'Refund the student', hint: 'The student gets everything back through Paystack.' },
];

/** The admin's decision. The note is kept on the dispute and the audit log. A partial refund needs an amount above zero and below the total. */
export function ResolveSheet({ booking, token, open, onClose, onDone }: { booking: Booking; token: () => Promise<string>; open: boolean; onClose: () => void; onDone: (b: Booking) => void }) {
  const [outcome, setOutcome] = useState<Outcome>('release');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const total = booking.amounts.totalKobo;
  const partial = nairaToKobo(amount);
  const refund = outcome === 'refund' ? total : outcome === 'partial_refund' ? (partial ?? 0) : 0;
  const bad = outcome === 'partial_refund' && (!partial || partial <= 0 || partial >= total);

  async function submit() {
    if (note.trim().length < 5) return setError('Say why, in a sentence or two.');
    if (bad) return setError(`Enter an amount above ₦0 and below ${formatNaira(total)}.`);
    setError(null);
    setBusy(true);
    try {
      const t = await token();
      const b = await lodgeApi.resolve(t, booking.id, { outcome, ...(outcome === 'partial_refund' && partial ? { refundKobo: partial } : {}), note: note.trim() });
      onDone(b);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && !busy && onClose()} title="Decide this dispute" description={`${booking.number} · ${formatNaira(total)} held`}
      footer={<Button size="lg" className="w-full" loading={busy} onClick={() => void submit()}>Confirm decision</Button>}>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Outcome">{OUTCOMES.map((o) => <Chip key={o.id} selected={outcome === o.id} onClick={() => setOutcome(o.id)}>{o.label}</Chip>)}</div>
        <p className="text-sm text-muted-foreground">{OUTCOMES.find((o) => o.id === outcome)?.hint}</p>
        {outcome === 'partial_refund' ? <Field label="Amount to return to the student (₦)" hint={`Less than ${formatNaira(total)}`}>{(a) => <Input id={a.id} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} placeholder={koboToNairaText(Math.round(total / 2))} />}</Field> : null}
        <dl className="space-y-1.5 rounded-card bg-soft p-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Back to the student</dt><dd className="font-medium tabular-nums">{formatNaira(refund)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">To the agent (before fee)</dt><dd className="font-medium tabular-nums">{formatNaira(Math.max(0, total - refund))}</dd></div>
        </dl>
        <Field label="Reason (the agent and student can read this)">{(a) => <Textarea id={a.id} rows={4} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What you checked and why you decided this" />}</Field>
        {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
      </div>
    </Sheet>
  );
}
