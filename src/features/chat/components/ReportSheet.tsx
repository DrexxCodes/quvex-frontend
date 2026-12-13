'use client';

import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Field, Textarea } from '@/components/ui/Input';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { cn } from '@/lib/cn';
import { chatApi } from '../api';
import { PAYMENT_WARNING, REPORT_REASONS } from '../constants';
import type { Conversation, Person, ReportReason, ReportTarget } from '../types';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversation: Conversation;
  members: Person[];
  /** Start on this person (from the details panel); undefined asks who in a room. */
  initialMemberId?: string | null;
}

/** Report a person (or a whole room). The last messages are saved with the report for our team. */
export function ReportSheet({ open, onOpenChange, conversation, members, initialMemberId }: Props) {
  const { run } = useAuthedApi();
  const others = members.filter((m) => m.memberId !== conversation.myMemberId);
  const direct = conversation.kind === 'direct';
  const [target, setTarget] = useState<string>('');
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [seen, setSeen] = useState(false);

  // each time the sheet opens: start clean, on the person asked for
  if (open && !seen) {
    setSeen(true);
    setTarget(initialMemberId ?? (direct ? (others[0]?.memberId ?? '') : ''));
    setReason(null);
    setDetails('');
    setError(null);
    setDone(false);
  }
  if (!open && seen) setSeen(false);

  const chosen: ReportTarget | null = target === 'room' ? { type: 'room' } : target ? { type: 'user', memberId: target } : null;

  const submit = async () => {
    if (!chosen || !reason) return;
    setBusy(true);
    setError(null);
    try {
      await run((t) => chatApi.report(t, conversation.id, { target: chosen, reason, details: details.trim() || null }));
      setDone(true);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={done ? 'Report sent' : 'Report'}
      description={done ? undefined : 'Our team reads the recent messages of this chat with your report. The other person is not told who reported.'}
      size="sm"
      footer={done ? <Button className="w-full" onClick={() => onOpenChange(false)}>Done</Button> : <Button className="w-full" onClick={() => void submit()} loading={busy} disabled={!chosen || !reason}>Send report</Button>}
    >
      {done ? (
        <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">Thank you. We will look at this chat. You can keep using Quvex as normal.</p>
      ) : (
        <div className="space-y-5">
          {!direct ? (
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Who are you reporting?</legend>
              {[{ id: 'room', label: 'The whole room' }, ...others.map((m) => ({ id: m.memberId, label: m.name }))].map((o) => (
                <label key={o.id} className={cn('flex cursor-pointer items-center gap-3 rounded-card border px-4 py-3 text-sm', target === o.id ? 'border-primary bg-primary-soft' : 'border-border/60 hover:bg-muted')}>
                  <input type="radio" name="report-target" className="accent-primary" checked={target === o.id} onChange={() => setTarget(o.id)} />
                  {o.label}
                </label>
              ))}
            </fieldset>
          ) : null}
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">What is wrong?</legend>
            {REPORT_REASONS.map((r) => (
              <label key={r.id} className={cn('flex cursor-pointer items-start gap-3 rounded-card border px-4 py-3', reason === r.id ? 'border-primary bg-primary-soft' : 'border-border/60 hover:bg-muted')}>
                <input type="radio" name="report-reason" className="mt-1 accent-primary" checked={reason === r.id} onChange={() => setReason(r.id)} />
                <span><span className="block text-sm font-medium">{r.label}</span><span className="block text-xs text-muted-foreground">{r.hint}</span></span>
              </label>
            ))}
          </fieldset>
          <Field label="More detail (optional)" hint={reason === 'off_platform' ? PAYMENT_WARNING : undefined}>
            {({ id }) => <Textarea id={id} value={details} onChange={(e) => setDetails(e.target.value)} maxLength={500} placeholder="What happened?" className="min-h-24" />}
          </Field>
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
        </div>
      )}
    </Sheet>
  );
}
