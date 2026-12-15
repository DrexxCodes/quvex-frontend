'use client';

import { KeyRound, ShieldCheck, TriangleAlert } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Field, Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi, usePaged } from '@/features/orders';
import { useInView } from '@/hooks/use-in-view';
import { dayLabel } from '@/lib/calendar-math';
import { formatNaira, lagosDay, nairaToKobo } from '@/lib/format';
import { walletApi } from '../api';
import { WITHDRAWAL_STATUS } from '../constants';
import type { Calendar, FeeMode, FeePreview, WalletSummary, Withdrawal } from '../types';
import { DaySheet } from './DaySheet';
import { EscrowCard } from './EscrowCard';
import { SalesCalendar } from './SalesCalendar';
import { ChangePinSheet, ForgotPinSheet, SetupSheet } from './SecuritySheets';

const Tile = ({ label, value, hint, tone }: { label: string; value: number; hint?: string; tone?: string }) => (
  <Card className="p-4">
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className={`mt-1 text-xl font-bold tabular-nums ${tone ?? ''}`}>{formatNaira(value)}</p>
    {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
  </Card>
);

function FeeCard({ mode, onMode }: { mode: FeeMode; onMode: (m: FeeMode) => Promise<void> }) {
  const { run } = useAuthedApi();
  const [price, setPrice] = useState('');
  const [preview, setPreview] = useState<FeePreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const kobo = price ? nairaToKobo(price) : null;

  useEffect(() => {
    const id = setTimeout(() => { if (!kobo || kobo < 100) { setPreview(null); return; } void run((t) => walletApi.feePreview(t, kobo)).then(setPreview).catch((e) => setError(errorText(e))); }, 350);
    return () => clearTimeout(id);
  }, [kobo, run, mode]);

  async function pick(m: FeeMode) {
    if (m === mode) return;
    setBusy(true); setError(null);
    try { await onMode(m); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  const shown = preview ? preview[mode] : null;
  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div>
        <h2 className="font-semibold">Who pays the Quvex fee?</h2>
        <p className="text-sm text-muted-foreground">Applies to new orders only. Orders already paid keep their fee.</p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Fee mode">
        <Chip selected={mode === 'absorb'} disabled={busy} onClick={() => void pick('absorb')}>I pay it (price stays the same)</Chip>
        <Chip selected={mode === 'pass'} disabled={busy} onClick={() => void pick('pass')}>Buyer pays it (added at checkout)</Chip>
      </div>
      <Field label="Try a price" hint="See what a sale earns you.">
        {(a) => <Input id={a.id} inputMode="decimal" placeholder="₦ 10,000" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ''))} />}
      </Field>
      {shown ? (
        <dl className="divide-y divide-border rounded-card bg-soft px-3 text-sm">
          <div className="flex justify-between py-2"><dt className="text-muted-foreground">Buyer pays</dt><dd className="tabular-nums">{formatNaira(shown.buyerPaysKobo)}</dd></div>
          <div className="flex justify-between py-2"><dt className="text-muted-foreground">Quvex fee</dt><dd className="tabular-nums">{formatNaira(shown.platformFeeKobo)}</dd></div>
          <div className="flex justify-between py-2 font-semibold"><dt>You earn</dt><dd className="tabular-nums">{formatNaira(shown.sellerNetKobo)}</dd></div>
        </dl>
      ) : null}
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
    </Card>
  );
}

function History({ refreshKey }: { refreshKey: number }) {
  const { run, signedIn } = useAuthedApi();
  const list = usePaged<Withdrawal>((cursor) => run((t) => walletApi.history(t, cursor)), `h${refreshKey}`, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore);
  return (
    <Card className="space-y-3 p-4 sm:p-5">
      <h2 className="font-semibold">Withdrawal history</h2>
      {list.loading ? <Skeleton className="h-16" /> : null}
      {list.error ? <p role="alert" className="text-sm text-danger">{list.error}</p> : null}
      {!list.loading && !list.items.length ? <p className="text-sm text-muted-foreground">Nothing withdrawn yet. Tap a green day in the calendar to start.</p> : null}
      <ul className="divide-y divide-border">
        {list.items.map((w) => (
          <li key={w.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="font-medium tabular-nums">{formatNaira(w.payoutKobo)} <span className="font-normal text-muted-foreground">for {dayLabel(w.saleDay)}</span></p>
              <p className="truncate text-xs text-muted-foreground">{w.accountName}, {w.bankName} {w.accountNumber}{w.failureReason ? `. ${w.failureReason}` : ''}</p>
            </div>
            <Badge tone={WITHDRAWAL_STATUS[w.status].tone}>{WITHDRAWAL_STATUS[w.status].label}</Badge>
          </li>
        ))}
      </ul>
      <div ref={sentinel} />
      {list.more ? <Skeleton className="h-10" /> : null}
    </Card>
  );
}

/** The seller's wallet: balances, the sales calendar, withdrawals, the PIN and fee settings. */
export function WalletScreen() {
  const { run, signedIn } = useAuthedApi();
  const [summary, setSummary] = useState<WalletSummary | null>(null);
  const [month, setMonth] = useState(() => lagosDay(new Date()).slice(0, 7));
  const [cal, setCal] = useState<Calendar | null>(null);
  const [calLoading, setCalLoading] = useState(true);
  const [calError, setCalError] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'setup' | 'change' | 'forgot' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    try { setSummary(await run((t) => walletApi.summary(t))); setError(null); } catch (e) { setError(errorText(e)); }
  }, [run]);
  const loadCalendar = useCallback(async (m: string) => {
    setCalLoading(true);
    try { setCal(await run((t) => walletApi.calendar(t, m))); setCalError(null); } catch (e) { setCalError(errorText(e)); } finally { setCalLoading(false); }
  }, [run]);

  useEffect(() => { if (!signedIn) return; const id = setTimeout(() => { void loadSummary(); }, 0); return () => clearTimeout(id); }, [signedIn, loadSummary]);
  useEffect(() => { if (!signedIn) return; const id = setTimeout(() => { void loadCalendar(month); }, 0); return () => clearTimeout(id); }, [signedIn, month, loadCalendar]);

  const refreshAll = useCallback(() => { void loadSummary(); void loadCalendar(month); setTick((n) => n + 1); }, [loadSummary, loadCalendar, month]);
  const sec = summary?.security;
  const b = summary?.balances;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Wallet</h1>
        <p className="text-sm text-muted-foreground">Money is released {summary ? `${summary.holdPeriodDays} ${summary.holdPeriodDays === 1 ? 'day' : 'days'} after each sale` : 'after the hold period'}. Withdraw one day at a time.</p>
      </div>

      {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
      {notice ? <p role="status" className="rounded-card bg-success-soft px-3 py-2 text-sm text-success">{notice}</p> : null}
      {summary?.blocked ? <p role="status" className="flex items-start gap-2 rounded-card bg-warning-soft px-3 py-2 text-sm text-warning"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />{summary.blocked.message}</p> : null}
      {b && b.owedKobo > 0 ? <p role="status" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">A refund took your balance below zero. You owe {formatNaira(b.owedKobo)}; it is taken from your next sales before you can withdraw.</p> : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {b ? (
          <>
            <Tile label="Ready to withdraw" value={b.withdrawableKobo} tone="text-success" />
            <Tile label="Pending" value={b.pendingKobo} hint="Still in the hold period" />
            <Tile label="On hold" value={b.heldKobo} hint="Open refund or dispute" />
            <Tile label="Withdrawn" value={b.withdrawnKobo} />
          </>
        ) : Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24 rounded-card" />)}
      </div>

      {summary ? <EscrowCard escrow={summary.escrow} /> : null}

      <SalesCalendar month={month} onMonth={setMonth} data={cal} loading={calLoading} error={calError} onSelect={setDay} />

      <History refreshKey={tick} />

      {summary ? <FeeCard mode={summary.feeMode} onMode={async (m) => { await run((t) => walletApi.setFeeMode(t, m)); await loadSummary(); }} /> : null}

      <Card className="space-y-3 p-4 sm:p-5">
        <div className="flex items-center gap-2"><ShieldCheck className="size-5 text-primary" aria-hidden /><h2 className="font-semibold">Withdrawal PIN</h2></div>
        {sec?.pinLockedUntil ? <p className="text-sm text-warning">Locked after wrong PINs until {new Date(sec.pinLockedUntil).toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit' })}.</p> : null}
        {!sec ? <Skeleton className="h-10" /> : !sec.pinSet ? (
          <>
            <p className="text-sm text-muted-foreground">Set a PIN and 3 security questions once. You need them to withdraw.</p>
            <Button onClick={() => setSheet('setup')}><KeyRound className="size-4" aria-hidden />Set up PIN</Button>
          </>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setSheet('change')}>Change PIN</Button>
            <Button variant="ghost" onClick={() => setSheet('forgot')}>Forgot PIN</Button>
          </div>
        )}
      </Card>

      <DaySheet day={day} summary={summary} onClose={() => setDay(null)} onChanged={refreshAll} onSetup={() => { setDay(null); setSheet('setup'); }} />
      <SetupSheet open={sheet === 'setup'} onClose={() => setSheet(null)} onDone={async () => { setSheet(null); setNotice('PIN saved. You can withdraw now.'); await loadSummary(); }} />
      {sec?.pinSet ? <ChangePinSheet open={sheet === 'change'} length={(sec.pinLength as 4 | 6) ?? 4} onClose={() => setSheet(null)} onDone={async (m) => { setSheet(null); setNotice(m); }} /> : null}
      {sec ? <ForgotPinSheet open={sheet === 'forgot'} security={sec} onClose={() => setSheet(null)} onDone={async (m) => { setSheet(null); setNotice(m); await loadSummary(); }} /> : null}
    </div>
  );
}
