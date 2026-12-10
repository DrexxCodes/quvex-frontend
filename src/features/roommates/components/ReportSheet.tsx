'use client';

import { Flag } from 'lucide-react';
import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Field, Textarea } from '@/components/ui/Input';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { roommatesApi } from '../api';
import { REPORT_REASONS } from '../constants';
import type { ReportReason, ReportTarget } from '../types';

/** "Report" for a post, a lodge, a product or a seller. Needs an account (so reports cannot be spammed anonymously), one report per person per thing. */
export function ReportButton({ targetType, targetId, label = 'Report' }: { targetType: ReportTarget; targetId: string; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="tap inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-danger"><Flag className="size-4" aria-hidden="true" />{label}</button>
      <ReportSheet open={open} onClose={() => setOpen(false)} targetType={targetType} targetId={targetId} />
    </>
  );
}

export function ReportSheet({ open, onClose, targetType, targetId }: { open: boolean; onClose: () => void; targetType: ReportTarget; targetId: string }) {
  const { run, signedIn, ready } = useAuthedApi();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function send() {
    if (!reason) return setError('Pick what is wrong.');
    setBusy(true); setError(null);
    try { await run((t) => roommatesApi.report(t, { targetType, targetId, reason, details: details.trim() || null })); setSent(true); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  const close = () => { if (!busy) { onClose(); setTimeout(() => { setSent(false); setReason(null); setDetails(''); setError(null); }, 200); } };

  return (
    <Sheet open={open} onOpenChange={(o) => !o && close()} title={sent ? 'Thank you' : 'Report this'} description={sent ? undefined : 'Tell us what is wrong. Quvex checks every report.'}
      footer={sent ? <Button size="lg" className="w-full" onClick={close}>Done</Button> : ready && signedIn ? <Button size="lg" variant="danger" className="w-full" loading={busy} onClick={() => void send()}>Send report</Button> : undefined}>
      {sent ? <p className="text-sm text-muted-foreground">Your report was sent. We will look into it and take action if it breaks the rules.</p>
      : ready && !signedIn ? <p className="text-sm text-muted-foreground">Sign in to send a report. It keeps reports honest.</p>
      : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Reason">{REPORT_REASONS.map((r) => <Chip key={r.id} selected={reason === r.id} onClick={() => setReason(r.id)}>{r.label}</Chip>)}</div>
          <Field label="More detail (optional)">{(a) => <Textarea id={a.id} rows={3} maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} />}</Field>
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
        </div>
      )}
    </Sheet>
  );
}
