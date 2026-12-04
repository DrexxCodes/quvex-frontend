'use client';

import { CheckCircle2, CreditCard, Plug, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDate } from '@/lib/format';
import { errorText } from '../hooks/use-admin-api';
import { usePaystack } from '../hooks/use-paystack';
import type { KeyTestReport, SecretStatus } from '../types';
import { PaystackKeysSheet } from './PaystackKeysSheet';

const ROWS = [
  { key: 'secretKey', label: 'Secret key' },
  { key: 'publicKey', label: 'Public key' },
  { key: 'webhookSecret', label: 'Webhook secret' },
] as const;

function KeyRow({ label, s }: { label: string; s: SecretStatus }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="truncate font-mono text-xs text-muted-foreground">{s.set ? (s.hint ?? 'Saved') : 'Not set'}</p>
      </div>
      {s.set ? <Badge tone="success">Saved</Badge> : <Badge tone="neutral">Empty</Badge>}
    </div>
  );
}

/** The single platform Paystack account: masked keys, Test Connection, and the keys sheet. */
export function PaystackCard() {
  const { status, error, test, save } = usePaystack();
  const [open, setOpen] = useState(false);
  const [testing, setTesting] = useState(false);
  const [report, setReport] = useState<KeyTestReport | null>(null);
  const [testError, setTestError] = useState<string | null>(null);

  async function check() {
    setTesting(true);
    setTestError(null);
    try {
      setReport(await test());
    } catch (e) {
      setReport(null);
      setTestError(errorText(e));
    } finally {
      setTesting(false);
    }
  }

  return (
    <Card className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary-soft-foreground"><CreditCard className="size-5" aria-hidden="true" /></span>
          <div>
            <h2 className="text-base font-semibold">Paystack</h2>
            <p className="text-sm text-muted-foreground">Takes upload fees now, buyer payments from Stage 5.</p>
          </div>
        </div>
        {status ? status.configured ? <Badge tone={status.mode === 'live' ? 'success' : 'warning'}>{status.mode === 'live' ? 'Live mode' : 'Test mode'}</Badge> : <Badge tone="danger">Not connected</Badge> : null}
      </div>

      {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
      {!status && !error ? (
        <div className="space-y-2" aria-busy="true"><Skeleton className="h-14 w-full rounded-2xl" /><Skeleton className="h-14 w-full rounded-2xl" /><Skeleton className="h-14 w-full rounded-2xl" /></div>
      ) : null}
      {status ? <div className="space-y-2">{ROWS.map((r) => <KeyRow key={r.key} label={r.label} s={status[r.key]} />)}</div> : null}

      {report ? (
        <p role="status" className={`flex items-start gap-2 rounded-card px-4 py-3 text-sm ${report.result === 'valid' ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'}`}>
          {report.result === 'valid' ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> : <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
          <span>{report.message} <span className="opacity-70">Checked {formatDate(report.checkedAt, { hour: 'numeric', minute: '2-digit' })}.</span></span>
        </p>
      ) : null}
      {testError ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{testError}</p> : null}

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setOpen(true)} disabled={!status}>{status?.configured ? 'Update keys' : 'Add keys'}</Button>
        <Button variant="outline" onClick={check} loading={testing} disabled={!status?.secretKey.set}>
          <Plug className="size-4" aria-hidden="true" />
          Test connection
        </Button>
      </div>

      <PaystackKeysSheet open={open} onOpenChange={setOpen} status={status} onTest={test} onSave={save} />
    </Card>
  );
}
