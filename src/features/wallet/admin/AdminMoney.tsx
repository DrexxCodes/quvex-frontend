'use client';

import { useCallback, useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Field, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi, usePaged } from '@/features/orders';
import { useInView } from '@/hooks/use-in-view';
import { dayLabel } from '@/lib/calendar-math';
import { formatDate, formatNaira } from '@/lib/format';
import { walletAdminApi } from '../api';
import { LEDGER_KINDS, WITHDRAWAL_STATUS } from '../constants';
import type { AdminWithdrawal, LedgerEntry, MoneySummary } from '../types';

const Tile = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <Card className="p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-xl font-bold tabular-nums">{value}</p>{hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}</Card>
);

const QUEUES = [
  { key: 'open', label: 'Needs action' },
  { key: 'success', label: 'Paid' },
  { key: 'failed', label: 'Failed' },
  { key: 'rejected', label: 'Rejected' },
] as const;

function Withdrawals({ onChanged }: { onChanged: () => void }) {
  const { run, signedIn } = useAuthedApi();
  const [queue, setQueue] = useState<string>('open');
  const [rejecting, setRejecting] = useState<AdminWithdrawal | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const list = usePaged<AdminWithdrawal>((cursor) => run((t) => walletAdminApi.withdrawals(t, queue, cursor)), queue, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore);

  async function act(w: AdminWithdrawal, kind: 'approve' | 'reject') {
    setBusy(w.id); setError(null);
    try {
      if (kind === 'approve') await run((t) => walletAdminApi.approve(t, w.id));
      else await run((t) => walletAdminApi.reject(t, w.id, reason.trim()));
      setRejecting(null); setReason('');
      await list.refresh();
      onChanged();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }
  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <h2 className="font-semibold">Withdrawals</h2>
      <div className="flex gap-2 overflow-x-auto">{QUEUES.map((q) => <Chip key={q.key} selected={queue === q.key} onClick={() => setQueue(q.key)}>{q.label}</Chip>)}</div>
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
      {list.loading ? <Skeleton className="h-20" /> : null}
      {!list.loading && !list.items.length ? <p className="text-sm text-muted-foreground">Nothing here.</p> : null}
      <ul className="divide-y divide-border">
        {list.items.map((w) => (
          <li key={w.id} className="space-y-2 py-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">{w.storeName} <span className="tabular-nums">{formatNaira(w.payoutKobo)}</span></p>
                <p className="text-xs text-muted-foreground">{dayLabel(w.saleDay)}. {w.accountName}, {w.bankName} {w.accountNumber}. Requested {formatDate(w.createdAt)}</p>
                {w.failureReason ? <p className="text-xs text-danger">{w.failureReason}</p> : null}
              </div>
              <Badge tone={WITHDRAWAL_STATUS[w.status].tone}>{WITHDRAWAL_STATUS[w.status].label}</Badge>
            </div>
            {w.status === 'pending_approval' ? (
              <div className="flex gap-2">
                <Button size="sm" loading={busy === w.id} onClick={() => void act(w, 'approve')}>Approve and send</Button>
                <Button size="sm" variant="danger" disabled={busy === w.id} onClick={() => { setRejecting(w); setReason(''); }}>Reject</Button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      <div ref={sentinel} />
      <Sheet open={Boolean(rejecting)} onOpenChange={(o) => !o && !busy && setRejecting(null)} title="Reject this withdrawal" description="The day goes back to Withdrawable and the seller sees your reason." size="sm"
        footer={<Button variant="danger" className="w-full" disabled={reason.trim().length < 3} loading={Boolean(busy)} onClick={() => rejecting && void act(rejecting, 'reject')}>Reject withdrawal</Button>}>
        <Field label="Reason">{(a) => <Textarea id={a.id} rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
      </Sheet>
    </Card>
  );
}

function Ledger() {
  const { run, signedIn } = useAuthedApi();
  const [kind, setKind] = useState('');
  const list = usePaged<LedgerEntry>((cursor) => run((t) => walletAdminApi.ledger(t, { kind, cursor })), kind, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore);
  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <h2 className="font-semibold">Ledger</h2>
      <div className="flex gap-2 overflow-x-auto">{LEDGER_KINDS.map((k) => <Chip key={k.key} selected={kind === k.key} onClick={() => setKind(k.key)}>{k.label}</Chip>)}</div>
      {list.error ? <p role="alert" className="text-sm text-danger">{list.error}</p> : null}
      {list.loading ? <Skeleton className="h-20" /> : null}
      <ul className="divide-y divide-border text-sm">
        {list.items.map((e) => (
          <li key={e.id} className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <p className="font-medium">{e.kind.replace(/_/g, ' ')}{e.orderNumber ? ` · ${e.orderNumber}` : ''}</p>
              <p className="truncate text-xs text-muted-foreground">{e.storeName ?? 'Platform'} · {formatDate(e.createdAt)}{e.note ? ` · ${e.note}` : ''}</p>
            </div>
            <span className={`tabular-nums ${e.amountKobo < 0 ? 'text-danger' : ''}`}>{formatNaira(e.amountKobo)}</span>
          </li>
        ))}
      </ul>
      <div ref={sentinel} />
    </Card>
  );
}

/** Admin money: what is owed, what waits for approval, platform income, the approval queue and the ledger. */
export function AdminMoney() {
  const { run, signedIn } = useAuthedApi();
  const [s, setS] = useState<MoneySummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    try { setS(await run((t) => walletAdminApi.summary(t))); setError(null); } catch (e) { setError(errorText(e)); }
  }, [run]);
  useEffect(() => { if (!signedIn) return; const id = setTimeout(() => { void load(); }, 0); return () => clearTimeout(id); }, [signedIn, load]);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Money</h1>
        <p className="text-sm text-muted-foreground">Seller balances, payout approvals and every ledger entry.</p>
      </div>
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {s ? (
          <>
            <Tile label="Owed to sellers" value={formatNaira(s.owedToSellersKobo)} />
            <Tile label="Waiting for approval" value={formatNaira(s.pendingApprovalKobo)} hint={`${s.pendingApprovalCount} ${s.pendingApprovalCount === 1 ? 'request' : 'requests'}`} />
            <Tile label="Platform fees earned" value={formatNaira(s.platformFeesKobo + s.uploadFeesKobo)} hint={`Upload fees ${formatNaira(s.uploadFeesKobo)}`} />
            <Tile label="Paystack balance" value={s.paystackBalanceKobo === null ? 'Not available' : formatNaira(s.paystackBalanceKobo)} hint={`${s.processingCount} on the way`} />
          </>
        ) : Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24 rounded-card" />)}
      </div>
      <Withdrawals onChanged={() => void load()} />
      <Ledger />
    </div>
  );
}
