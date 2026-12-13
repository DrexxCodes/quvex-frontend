'use client';

import { Search, UserSearch } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { formatDate } from '@/lib/format';
import { usersApi } from '../api';
import type { UserDetail, UserProfile } from '../types';
import { AccountActions } from './AccountActions';
import { DevicesCard } from './DevicesCard';
import { ProfileCard, ROLE } from './ProfileCard';
import { ReferralCard } from './ReferralCard';
import { StoreCard } from './StoreCard';
import { WithdrawalsCard } from './WithdrawalsCard';

const initials = (p: UserProfile) => (p.fullName ?? p.email).split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');

/**
 * Admin: type an email, see everything about that person. Phones get one column; from the lg breakpoint the cards sit in a three-column grid
 * (profile, store, referrals; then devices beside the withdrawals). Plain cards only: no overlays, no pop-ups.
 */
export function UsersAdmin() {
  const { run } = useAuthedApi();
  const [email, setEmail] = useState('');
  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function find(e: FormEvent) {
    e.preventDefault();
    const q = email.trim();
    if (!q) return;
    setBusy(true);
    setError(null);
    try {
      setDetail(await run((t) => usersApi.lookup(t, q)));
    } catch (err) {
      setDetail(null);
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  const patch = (p: Pick<UserProfile, 'disabledAt' | 'disabledReason'>) => setDetail((d) => (d ? { ...d, profile: { ...d.profile, ...p } } : d));
  const p = detail?.profile;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground">Look someone up by email.</p>
      </div>

      <form onSubmit={(e) => void find(e)} className="flex max-w-xl gap-2" role="search">
        <Input type="email" inputMode="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" aria-label="Email address" className="flex-1" />
        <Button type="submit" loading={busy} disabled={!email.trim()}><Search className="size-4" aria-hidden="true" />Find</Button>
      </form>
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}

      {!detail || !p ? (
        !error ? (
          <Card className="flex flex-col items-center gap-2 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><UserSearch className="size-6" aria-hidden="true" /></span>
            <p className="font-medium">Enter an email to begin</p>
          </Card>
        ) : null
      ) : (
        <>
          <Card className="flex flex-col gap-4 p-4 md:flex-row md:items-start md:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-base font-semibold text-primary-soft-foreground" aria-hidden="true">{initials(p)}</span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-lg font-semibold">{p.fullName ?? p.email}</p>
                  <Badge tone={ROLE[p.role].tone}>{ROLE[p.role].label}</Badge>
                  {p.disabledAt ? <Badge tone="danger">Switched off</Badge> : <Badge tone="success">Active</Badge>}
                </div>
                <p className="truncate text-sm text-muted-foreground">{p.fullName ? `${p.email} · ` : ''}Joined {formatDate(p.joinedAt)}</p>
                {p.disabledAt ? <p className="mt-1 text-sm text-danger">Off since {formatDate(p.disabledAt)}{p.disabledReason ? `: ${p.disabledReason}` : ''}</p> : null}
              </div>
            </div>
            <div className="md:max-w-sm md:shrink-0"><AccountActions key={p.id + String(Boolean(p.disabledAt))} profile={p} onChange={patch} /></div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-3">
            <ProfileCard p={p} />
            <StoreCard store={detail.store} />
            <ReferralCard r={detail.referral} />
          </div>
          <div className="grid items-start gap-4 lg:grid-cols-3">
            <DevicesCard devices={detail.devices} />
            <div className="lg:col-span-2"><WithdrawalsCard key={p.id} userId={p.id} first={detail.withdrawals} /></div>
          </div>
        </>
      )}
    </div>
  );
}
