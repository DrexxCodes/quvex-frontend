'use client';

import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { formatDate } from '@/lib/format';
import { iamApi } from '../api';
import { sameScopes } from '../lib/scopes';
import type { TeamMember } from '../types';
import { ScopePicker } from './ScopePicker';
import { useScopes } from './ScopeProvider';

interface Props {
  member: TeamMember | null;
  onClose: () => void;
  onSaved: (member: TeamMember) => void;
  onRemoved: (userId: string) => void;
}

/** One teammate: switch them on or off, change what they can do, or (super admin) take the role away. */
export function MemberSheet({ member, onClose, onSaved, onRemoved }: Props) {
  const { run } = useAuthedApi();
  const { catalog, isSuper, scopes: mine, userId: me } = useScopes();
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [draft, setDraft] = useState<string[]>([]);
  const [active, setActive] = useState(true);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (member && loadedFor !== member.userId) {
    setLoadedFor(member.userId); setDraft(member.scopes); setActive(member.active); setConfirmRemove(false); setError(null);
  }
  if (!member && loadedFor) setLoadedFor(null);

  const self = member?.userId === me;
  const locked = member?.isSuper || self;
  // Without super powers you can only change scopes you hold yourself (the server enforces the same rule).
  const notMine = isSuper ? undefined : new Set(catalog.map((c) => c.scope).filter((s) => !mine.has(s)));
  const dirty = member ? !sameScopes(draft, member.scopes) || active !== member.active : false;

  async function save() {
    if (!member) return;
    setBusy(true); setError(null);
    try {
      const saved = await run((t) => iamApi.update(t, member.userId, { ...(sameScopes(draft, member.scopes) ? {} : { scopes: draft }), ...(active !== member.active ? { active } : {}) }));
      onSaved(saved);
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  async function remove() {
    if (!member) return;
    setBusy(true); setError(null);
    try { await run((t) => iamApi.remove(t, member.userId)); onRemoved(member.userId); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }

  const footer = !member || locked ? undefined : (
    <div className="space-y-3">
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      {confirmRemove ? (
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" disabled={busy} onClick={() => setConfirmRemove(false)}>Keep them</Button>
          <Button variant="danger" className="flex-1" loading={busy} onClick={() => void remove()}>Yes, remove admin role</Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {isSuper ? <Button variant="danger" className="flex-1" disabled={busy} onClick={() => setConfirmRemove(true)}>Remove</Button> : null}
          <Button className="flex-[2]" loading={busy} disabled={!dirty} onClick={() => void save()}>Save changes</Button>
        </div>
      )}
    </div>
  );

  return (
    <Sheet open={Boolean(member)} onOpenChange={(o) => !o && !busy && onClose()} size="lg" title={member?.fullName ?? member?.email ?? 'Teammate'} description={member?.fullName ? member.email : undefined} footer={footer}>
      {member ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {member.isSuper ? <Badge tone="purple">Super admin</Badge> : null}
            {self ? <Badge tone="info">You</Badge> : null}
            <Badge tone={member.active ? 'success' : 'neutral'}>{member.active ? 'On' : 'Switched off'}</Badge>
            <span className="text-xs text-muted-foreground">Added {formatDate(member.createdAt)}{member.addedByEmail ? ` by ${member.addedByEmail}` : ''}</span>
          </div>

          {member.isSuper ? (
            <p className="rounded-card bg-muted px-3 py-2 text-sm">Super admins hold every scope, always. They are made and removed with the <code>make-admin</code> script, not from here.</p>
          ) : self ? (
            <p className="rounded-card bg-muted px-3 py-2 text-sm">You cannot change your own access. Ask another admin.</p>
          ) : (
            <label className="flex items-center justify-between gap-3 rounded-card border border-border/70 p-3">
              <span>
                <span className="block text-sm font-semibold">Admin access is on</span>
                <span className="block text-xs text-muted-foreground">Off locks them out of the admin area. Their scopes are kept.</span>
              </span>
              <Switch aria-label="Admin access" checked={active} onCheckedChange={setActive} disabled={busy} />
            </label>
          )}

          <ScopePicker catalog={catalog} value={locked ? member.scopes : draft} onChange={setDraft} {...(notMine ? { locked: notMine } : {})} disabled={locked || busy} />
        </div>
      ) : null}
    </Sheet>
  );
}
