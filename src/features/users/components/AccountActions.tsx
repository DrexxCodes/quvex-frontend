'use client';

import { Ban, KeyRound, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { useScopes } from '@/features/iam';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { usersApi } from '../api';
import type { UserProfile } from '../types';

type Mode = null | 'disable' | 'enable' | 'reset';

/**
 * Switch the account off or on, or email a password reset. Each asks once, in place (no pop-up). Only what the admin's permissions allow is shown,
 * and nothing at all for their own account or for accounts they may not touch (the server checks the same rules).
 */
export function AccountActions({ profile, onChange }: { profile: UserProfile; onChange: (patch: Pick<UserProfile, 'disabledAt' | 'disabledReason'>) => void }) {
  const { scopes, isSuper, userId } = useScopes();
  const { run } = useAuthedApi();
  const [mode, setMode] = useState<Mode>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const off = Boolean(profile.disabledAt);
  const locked = profile.id === userId || (profile.admin !== null && (profile.admin.isSuper || !isSuper));
  const canDisable = scopes.has('users.disable') && !locked;
  const canReset = scopes.has('users.reset') && !locked && !off;
  if (!canDisable && !canReset) return null;

  function pick(m: Mode) {
    setMode(m);
    setNote(null);
    setReason('');
  }

  async function confirm() {
    setBusy(true);
    setNote(null);
    try {
      if (mode === 'disable') {
        const r = await run((t) => usersApi.disable(t, profile.id, reason.trim()));
        onChange({ disabledAt: r.disabledAt, disabledReason: reason.trim() });
        setNote({ ok: r.signInBlocked, text: r.signInBlocked ? 'Account switched off. They are signed out and cannot sign in.' : 'Account switched off, but sign-in could not be blocked at the provider. They are signed out of the app; try again to block it.' });
      } else if (mode === 'enable') {
        const r = await run((t) => usersApi.enable(t, profile.id));
        onChange({ disabledAt: r.disabledAt, disabledReason: null });
        setNote({ ok: true, text: 'Account switched back on. They can sign in again.' });
      } else if (mode === 'reset') {
        await run((t) => usersApi.passwordReset(t, profile.id));
        setNote({ ok: true, text: `A reset link was emailed to ${profile.email}.` });
      }
      setMode(null);
    } catch (e) {
      setNote({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  const needsReason = mode === 'disable';
  const question = mode === 'disable' ? 'Switch this account off? They are signed out at once, cannot sign in, and stop getting notifications.' : mode === 'enable' ? 'Switch this account back on?' : `Email a password reset link to ${profile.email}?`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {canDisable ? (off ? <Button variant="outline" size="sm" onClick={() => pick('enable')}><RotateCcw className="size-4" aria-hidden="true" />Switch on</Button> : <Button variant="outline" size="sm" onClick={() => pick('disable')}><Ban className="size-4" aria-hidden="true" />Switch off</Button>) : null}
        {canReset ? <Button variant="outline" size="sm" onClick={() => pick('reset')}><KeyRound className="size-4" aria-hidden="true" />Send password reset</Button> : null}
      </div>
      {mode ? (
        <div className="space-y-3 rounded-card border border-border p-3" role="alertdialog" aria-label="Confirm">
          <p className="text-sm">{question}</p>
          {needsReason ? <Textarea value={reason} maxLength={300} placeholder="Why? (kept in the audit log)" aria-label="Reason" onChange={(e) => setReason(e.target.value)} /> : null}
          <div className="flex gap-2">
            <Button variant={mode === 'disable' ? 'danger' : 'primary'} size="sm" loading={busy} disabled={needsReason && reason.trim().length < 3} onClick={() => void confirm()}>Confirm</Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => pick(null)}>Cancel</Button>
          </div>
        </div>
      ) : null}
      {note ? <p role={note.ok ? 'status' : 'alert'} className={note.ok ? 'text-sm text-success' : 'text-sm text-danger'}>{note.text}</p> : null}
    </div>
  );
}
