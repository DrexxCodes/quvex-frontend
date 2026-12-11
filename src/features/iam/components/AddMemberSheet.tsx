'use client';

import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { iamApi } from '../api';
import type { TeamMember } from '../types';
import { ScopePicker } from './ScopePicker';
import { useScopes } from './ScopeProvider';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Make an existing Quvex buyer account an admin, with only the scopes picked here. Super admins only. */
export function AddMemberSheet({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: (member: TeamMember) => void }) {
  const { run } = useAuthedApi();
  const { catalog } = useScopes();
  const [email, setEmail] = useState('');
  const [scopes, setScopes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const valid = EMAIL_RE.test(email.trim());

  async function submit() {
    setBusy(true); setError(null);
    try {
      const member = await run((t) => iamApi.add(t, { email: email.trim().toLowerCase(), scopes }));
      setEmail(''); setScopes([]);
      onAdded(member);
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => !o && !busy && onClose()}
      size="lg"
      title="Add a teammate"
      description="They need a Quvex account first. Pick only what they should be able to do."
      footer={
        <div className="space-y-3">
          {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
          <Button className="w-full" loading={busy} disabled={!valid} onClick={() => void submit()}>Make admin</Button>
        </div>
      }
    >
      <div className="space-y-5">
        <Field label="Their account email">
          {({ id }) => <Input id={id} type="email" inputMode="email" autoComplete="off" placeholder="teammate@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>
        <ScopePicker catalog={catalog} value={scopes} onChange={setScopes} disabled={busy} />
      </div>
    </Sheet>
  );
}
