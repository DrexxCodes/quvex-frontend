'use client';

import { CheckCircle2, Lock } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { createAttemptKeys } from '@/features/checkout';
import { ApiError } from '@/lib/api';
import { dayLabel } from '@/lib/calendar-math';
import { formatNaira } from '@/lib/format';
import { errorText, useAuthedApi } from '@/features/orders';
import { walletApi } from '../api';
import { DAY_STATE, WITHDRAWAL_STATUS } from '../constants';
import type { Bank, BankAccount, Block, DayDetail, Resolved, WalletSummary } from '../types';
import { BankPicker } from './BankPicker';
import { PinPad } from './PinPad';

const Row = ({ k, v, strong }: { k: string; v: string; strong?: boolean }) => (
  <div className={`flex justify-between gap-3 py-1.5 text-sm ${strong ? 'font-semibold' : ''}`}><dt className="text-muted-foreground">{k}</dt><dd className="tabular-nums">{v}</dd></div>
);

type Step = 'day' | 'bank' | 'pin' | 'done';

const PIN_LINK_TEXT = 'transaction PIN and security questions';

/** The reason a day cannot be withdrawn. When the PIN is not set, the words naming it open the setup sheet. */
function BlockedMessage({ block, onSetup }: { block: Block; onSetup: () => void }) {
  const at = block.code === 'pin_not_set' ? block.message.indexOf(PIN_LINK_TEXT) : -1;
  if (at < 0) return <>{block.message}</>;
  return (
    <span>
      {block.message.slice(0, at)}
      <button type="button" onClick={onSetup} className="font-medium text-primary underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{PIN_LINK_TEXT}</button>
      {block.message.slice(at + PIN_LINK_TEXT.length)}
    </span>
  );
}

/** One sale day: what it earned, why it can or cannot be withdrawn, and the whole withdraw flow (bank, PIN, confirmation). */
export function DaySheet({ day, summary, onClose, onChanged, onSetup }: { day: string | null; summary: WalletSummary | null; onClose: () => void; onChanged: () => void; onSetup: () => void }) {
  const { run } = useAuthedApi();
  const [detail, setDetail] = useState<DayDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [step, setStep] = useState<Step>('day');
  const [banks, setBanks] = useState<Bank[]>([]);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [bankCode, setBankCode] = useState('');
  const [number, setNumber] = useState('');
  const [resolved, setResolved] = useState<Resolved | null>(null);
  const [save, setSave] = useState(true);
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const keys = useMemo(() => createAttemptKeys(), []);

  const load = useCallback(async (d: string) => {
    try {
      setDetail(await run((t) => walletApi.day(t, d)));
      setLoadError(null);
    } catch (e) {
      setLoadError(errorText(e));
    }
  }, [run]);

  useEffect(() => {
    if (!day) return;
    const id = setTimeout(() => {
      setDetail(null); setStep('day'); setResolved(null); setPin(''); setError(null); setNumber(''); setBankCode('');
      void load(day);
    }, 0);
    return () => clearTimeout(id);
  }, [day, load]);

  async function startWithdraw() {
    if (!summary?.security.pinSet) { onSetup(); return; }
    setStep('bank'); setError(null);
    if (!banks.length) void run((t) => walletApi.banks(t)).then(setBanks).catch((e) => setError(errorText(e)));
    void run((t) => walletApi.accounts(t)).then(setAccounts).catch(() => undefined);
  }

  async function check() {
    setBusy(true); setError(null);
    try {
      setResolved(await run((t) => walletApi.resolve(t, bankCode, number)));
    } catch (e) {
      setResolved(null);
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  // the key follows the day, amount and account, so a retry reuses it and any change gets a new one
  const fingerprint = `${day}|${detail?.payout.amountKobo}|${resolved?.validationToken.slice(-12)}`;

  async function submit(code: string) {
    if (!day || !detail || !resolved) return;
    setBusy(true); setError(null);
    const idempotencyKey = keys(fingerprint);
    try {
      const { confirmToken } = await run((t) => walletApi.pinCheck(t, { pin: code, day, idempotencyKey }));
      await run((t) => walletApi.withdraw(t, { day, expectedKobo: detail.payout.amountKobo, idempotencyKey, validationToken: resolved.validationToken, confirmToken, saveAccount: save }));
      setStep('done');
      onChanged();
    } catch (e) {
      setPin('');
      if (e instanceof ApiError && e.code === 'AMOUNT_CHANGED') {
        setError('This day changed while you were checking it. Review the new amount.');
        setStep('day');
        await load(day);
      } else {
        setError(errorText(e));
        if (e instanceof ApiError && (e.status === 423 || e.code === 'PAYOUT_FROZEN')) { setStep('day'); await load(day); onChanged(); }
      }
    } finally {
      setBusy(false);
    }
  }

  const t = detail?.totals;
  const p = detail?.payout;
  const canWithdraw = Boolean(detail && !detail.blocked && p && p.amountKobo > 0);

  return (
    <Sheet open={Boolean(day)} onOpenChange={(o) => !o && !busy && onClose()} title={day ? dayLabel(day, true) : ''} size="md"
      footer={step === 'day' && detail ? (
        canWithdraw ? <Button className="w-full" onClick={() => void startWithdraw()}>Withdraw {formatNaira(p!.receiveKobo)}</Button> : detail.blocked ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Lock className="size-4 shrink-0" aria-hidden /><BlockedMessage block={detail.blocked} onSetup={onSetup} /></p> : undefined
      ) : step === 'bank' ? <Button className="w-full" disabled={!resolved} onClick={() => { setPin(''); setStep('pin'); }}>Continue</Button> : step === 'done' ? <Button className="w-full" onClick={onClose}>Done</Button> : undefined}>
      <div className="space-y-4 pb-2">
        {loadError ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{loadError}</p> : null}
        {!detail && !loadError ? <div className="space-y-2"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-24" /><Skeleton className="h-24" /></div> : null}

        {detail && step === 'day' ? (
          <>
            {t?.state ? <Badge tone={DAY_STATE[t.state].tone}>{DAY_STATE[t.state].label}</Badge> : null}
            {error ? <p role="alert" className="rounded-card bg-warning-soft px-3 py-2 text-sm text-warning">{error}</p> : null}
            {t?.freeze ? <p className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">Frozen: {t.freeze.reason}</p> : null}
            <dl className="divide-y divide-border rounded-card bg-soft px-3">
              <Row k={`Sales (${t!.orders} ${t!.orders === 1 ? 'order' : 'orders'})`} v={formatNaira(t!.grossKobo)} />
              <Row k="Platform fees" v={`-${formatNaira(t!.feesKobo)}`} />
              {t!.refundsKobo ? <Row k="Refunds" v={`-${formatNaira(t!.refundsKobo)}`} /> : null}
              <Row k="You earned" v={formatNaira(t!.netKobo)} strong />
              <Row k="Ready to withdraw" v={formatNaira(t!.withdrawableKobo)} />
              {t!.pendingKobo ? <Row k={t!.unlocksAt ? `Pending, unlocks ${new Date(t!.unlocksAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}` : 'Pending'} v={formatNaira(t!.pendingKobo)} /> : null}
              {t!.heldKobo ? <Row k="On hold (open refund or dispute)" v={formatNaira(t!.heldKobo)} /> : null}
              {t!.withdrawnKobo ? <Row k="Already withdrawn" v={formatNaira(t!.withdrawnKobo)} /> : null}
            </dl>
            {canWithdraw ? (
              <dl className="divide-y divide-border rounded-card bg-primary-soft px-3 text-primary-soft-foreground">
                <Row k="Withdrawing" v={formatNaira(p!.amountKobo)} />
                <Row k={p!.feePayer === 'platform' ? 'Payout fee (Quvex pays)' : 'Payout fee'} v={p!.feePayer === 'platform' ? formatNaira(0) : `-${formatNaira(p!.feeKobo)}`} />
                <Row k="You receive" v={formatNaira(p!.receiveKobo)} strong />
              </dl>
            ) : null}
            {detail.withdrawals.length ? (
              <section aria-label="Withdrawals from this day" className="space-y-2">
                <h3 className="text-sm font-semibold">Withdrawals from this day</h3>
                <ul className="space-y-2">
                  {detail.withdrawals.map((w) => (
                    <li key={w.id} className="flex items-center justify-between gap-2 rounded-card bg-soft px-3 py-2 text-sm">
                      <span>{formatNaira(w.payoutKobo)} to {w.bankName}</span><Badge tone={WITHDRAWAL_STATUS[w.status].tone}>{WITHDRAWAL_STATUS[w.status].label}</Badge>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {detail.orders.length ? (
              <section aria-label="Orders" className="space-y-2">
                <h3 className="text-sm font-semibold">Orders</h3>
                <ul className="divide-y divide-border rounded-card bg-soft px-3 text-sm">
                  {detail.orders.map((o) => (
                    <li key={o.orderId} className="flex justify-between gap-2 py-2"><span>{o.orderNumber}{o.kind === 'lodge' ? <span className="ml-2 rounded-full bg-info-soft px-2 py-0.5 text-xs text-info">Lodge</span> : null}</span><span className="tabular-nums">{formatNaira(o.netKobo)}</span></li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        ) : null}

        {step === 'bank' ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Where should we send {formatNaira(p?.receiveKobo ?? 0)}?</p>
            {accounts.length ? (
              <div className="space-y-1.5"><p className="text-sm font-medium">Saved accounts</p>
                <ul className="flex flex-wrap gap-2">
                  {accounts.map((a) => (
                    <li key={a.id}><button type="button" onClick={() => { setBankCode(a.bankCode); setResolved(null); }} className="rounded-full bg-muted px-3 py-2 text-sm hover:bg-border">{a.bankName} {a.accountNumber}</button></li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground">For your safety, type the full number again.</p>
              </div>
            ) : null}
            <BankPicker banks={banks} value={bankCode} onChange={(c) => { setBankCode(c); setResolved(null); }} loading={!banks.length && !error} />
            <Field label="Account number" error={error ?? undefined}>
              {(a) => <Input id={a.id} inputMode="numeric" autoComplete="off" maxLength={10} value={number} aria-invalid={a.invalid} onChange={(e) => { setNumber(e.target.value.replace(/\D/g, '')); setResolved(null); setError(null); }} />}
            </Field>
            {!resolved ? <Button variant="secondary" className="w-full" disabled={!bankCode || number.length !== 10} loading={busy} onClick={() => void check()}>Check account</Button> : (
              <div role="status" className="flex items-start gap-2 rounded-card bg-success-soft px-3 py-3 text-success"><CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden /><div><p className="font-semibold">{resolved.accountName}</p><p className="text-sm">{resolved.bankName}. Make sure this is you.</p></div></div>
            )}
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="size-4" />Save this account for next time</label>
          </div>
        ) : null}

        {step === 'pin' ? (
          <div className="space-y-4">
            <div className="rounded-card bg-soft px-3 py-2 text-sm">Sending <strong>{formatNaira(p!.receiveKobo)}</strong> to <strong>{resolved?.accountName}</strong>, {resolved?.bankName}</div>
            <p className="text-center text-sm text-muted-foreground">Enter your withdrawal PIN</p>
            <PinPad label="Withdrawal PIN" length={(summary?.security.pinLength as 4 | 6) ?? 4} value={pin} onChange={setPin} onComplete={(c) => void submit(c)} disabled={busy} invalid={Boolean(error)} />
            {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
            <button type="button" className="mx-auto block text-sm text-muted-foreground underline-offset-2 hover:underline" disabled={busy} onClick={() => setStep('bank')}>Back</button>
          </div>
        ) : null}

        {step === 'done' ? (
          <div className="space-y-2 py-6 text-center">
            <CheckCircle2 className="mx-auto size-12 text-success" aria-hidden />
            <p className="text-lg font-semibold">Withdrawal requested</p>
            <p className="text-sm text-muted-foreground">{formatNaira(p?.receiveKobo ?? 0)} is on its way to {resolved?.accountName}. If we need to approve it first, you will see it waiting in your history.</p>
          </div>
        ) : null}
      </div>
    </Sheet>
  );
}
