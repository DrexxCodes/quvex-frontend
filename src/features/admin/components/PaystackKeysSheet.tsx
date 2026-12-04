'use client';

import { CheckCircle2, KeyRound, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { errorText } from '../hooks/use-admin-api';
import type { KeyTestReport, KeysInput, PaystackStatus } from '../types';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: PaystackStatus | null;
  onTest: (keys: Pick<KeysInput, 'publicKey' | 'secretKey'>) => Promise<KeyTestReport>;
  onSave: (keys: KeysInput) => Promise<unknown>;
}

/** Keys are typed here, checked with Paystack, then stored encrypted. They are never shown again, only a masked hint. */
export function PaystackKeysSheet({ open, onOpenChange, status, onTest, onSave }: Props) {
  const [secretKey, setSecretKey] = useState('');
  const [publicKey, setPublicKey] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [busy, setBusy] = useState<'test' | 'save' | null>(null);
  const [report, setReport] = useState<KeyTestReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const keys = (): KeysInput => ({
    ...(secretKey.trim() ? { secretKey: secretKey.trim() } : {}),
    ...(publicKey.trim() ? { publicKey: publicKey.trim() } : {}),
    ...(webhookSecret.trim() ? { webhookSecret: webhookSecret.trim() } : {}),
  });
  const empty = Object.keys(keys()).length === 0;

  function reset() {
    setSecretKey('');
    setPublicKey('');
    setWebhookSecret('');
    setReport(null);
    setError(null);
  }

  function close(o: boolean) {
    if (busy) return;
    if (!o) reset();
    onOpenChange(o);
  }

  async function test() {
    setBusy('test');
    setError(null);
    try {
      setReport(await onTest({ ...(secretKey.trim() ? { secretKey: secretKey.trim() } : {}), ...(publicKey.trim() ? { publicKey: publicKey.trim() } : {}) }));
    } catch (e) {
      setReport(null);
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    setBusy('save');
    setError(null);
    try {
      await onSave(keys());
      setBusy(null);
      reset();
      onOpenChange(false);
    } catch (e) {
      setError(errorText(e));
      setBusy(null);
    }
  }

  const saved = (s: { hint: string | null } | undefined) => (s?.hint ? `Saved: ${s.hint}. Leave empty to keep it.` : 'Not set yet.');

  return (
    <Sheet
      open={open}
      onOpenChange={close}
      title="Paystack keys"
      description="Paste your keys from the Paystack dashboard. The secret key is checked with Paystack before it is saved."
      size="md"
      dismissible={busy === null}
      footer={
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={test} loading={busy === 'test'} disabled={busy === 'save' || (empty && !status?.secretKey.set)}>
            Test connection
          </Button>
          <Button className="flex-1" onClick={save} loading={busy === 'save'} disabled={empty || busy === 'test'}>
            Save keys
          </Button>
        </div>
      }
    >
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()} autoComplete="off">
        <Field label="Secret key" hint={saved(status?.secretKey)}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} type="password" placeholder="sk_live_..." aria-describedby={describedBy} aria-invalid={invalid} value={secretKey} onChange={(e) => setSecretKey(e.target.value)} autoComplete="off" spellCheck={false} />
          )}
        </Field>
        <Field label="Public key" hint={saved(status?.publicKey)}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} placeholder="pk_live_..." aria-describedby={describedBy} aria-invalid={invalid} value={publicKey} onChange={(e) => setPublicKey(e.target.value)} autoComplete="off" spellCheck={false} />
          )}
        </Field>
        <Field label="Webhook secret (optional)" hint={status?.webhookSecret.set ? `Saved: ${status.webhookSecret.hint ?? 'set'}. Leave empty to keep it.` : 'Used from Stage 5, when Paystack webhooks are switched on.'}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} type="password" aria-describedby={describedBy} aria-invalid={invalid} value={webhookSecret} onChange={(e) => setWebhookSecret(e.target.value)} autoComplete="off" spellCheck={false} />
          )}
        </Field>

        {report ? (
          <p role="status" className={`flex items-start gap-2 rounded-card px-4 py-3 text-sm ${report.result === 'valid' ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'}`}>
            {report.result === 'valid' ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> : <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
            <span>{report.message}</span>
          </p>
        ) : null}
        {error ? <p role="alert" className="flex items-start gap-2 rounded-card bg-danger-soft px-4 py-3 text-sm text-danger"><XCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{error}</p> : null}
        <p className="flex items-start gap-2 text-xs text-muted-foreground"><KeyRound className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />Keys are encrypted on the server and never shown again. Invalid keys are rejected and nothing is stored.</p>
      </form>
    </Sheet>
  );
}
