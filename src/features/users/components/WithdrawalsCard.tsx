'use client';

import { Wallet } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import type { BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { formatDate, formatNaira } from '@/lib/format';
import { usersApi } from '../api';
import type { WithdrawalPage } from '../types';
import { SectionTitle } from './Facts';

const TONE: Record<string, BadgeTone> = { success: 'success', processing: 'info', pending_approval: 'warning', failed: 'danger', reversed: 'danger', rejected: 'danger' };
const label = (s: string) => s.replace('_', ' ');

/** Newest first, 10 at a time. Bank accounts show their last four digits only. */
export function WithdrawalsCard({ userId, first }: { userId: string; first: WithdrawalPage }) {
  const { run } = useAuthedApi();
  const [page, setPage] = useState(first);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function more() {
    if (!page.nextCursor) return;
    setBusy(true);
    setError(null);
    try {
      const next = await run((t) => usersApi.withdrawals(t, userId, page.nextCursor));
      setPage((p) => ({ items: [...p.items, ...next.items.filter((i) => !p.items.some((x) => x.id === i.id))], nextCursor: next.nextCursor }));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="p-4">
      <SectionTitle>Withdrawals</SectionTitle>
      {!page.items.length ? (
        <div className="flex items-center gap-3 text-sm text-muted-foreground"><Wallet className="size-5" aria-hidden="true" />No withdrawals.</div>
      ) : (
        <ul className="divide-y divide-border/60">
          {page.items.map((w) => (
            <li key={w.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-2.5 first:pt-0 sm:grid-cols-[8rem_minmax(0,1fr)_7rem_8rem]">
              <span className="text-sm font-medium sm:order-1">{formatDate(w.createdAt)}</span>
              <span className="col-span-2 min-w-0 truncate text-sm text-muted-foreground sm:order-2 sm:col-span-1">
                {w.bankName} ••{w.accountLast4} · sales of {formatDate(w.saleDay)}{w.failureReason ? ` · ${w.failureReason}` : ''}
              </span>
              <span className="text-right text-sm font-semibold tabular-nums sm:order-3">{formatNaira(w.payoutKobo)}</span>
              <span className="row-start-1 justify-self-end sm:order-4 sm:row-start-auto sm:justify-self-end"><Badge tone={TONE[w.status] ?? 'neutral'}>{label(w.status)}</Badge></span>
            </li>
          ))}
        </ul>
      )}
      {error ? <p role="alert" className="mt-2 text-sm text-danger">{error}</p> : null}
      {page.nextCursor ? <Button variant="outline" size="sm" className="mt-3" loading={busy} onClick={() => void more()}>Load more</Button> : null}
    </Card>
  );
}
