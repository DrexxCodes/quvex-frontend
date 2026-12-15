'use client';

import { BedDouble, Info } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { formatDate, formatNaira, plural } from '@/lib/format';
import type { EscrowHeld } from '../types';

/**
 * Lodge money that students have paid but that is not released yet. It is NOT in the wallet balances: it joins them when the student
 * confirms, the release window ends, or Quvex rules for the agent. Shown only while something is in escrow.
 */
export function EscrowCard({ escrow }: { escrow: EscrowHeld }) {
  const [open, setOpen] = useState(false);
  const total = escrow.heldKobo + escrow.disputedKobo;
  if (escrow.heldCount + escrow.disputedCount === 0) return null;

  return (
    <Card className="space-y-2 border-emerald-500/30 bg-primary-soft/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary-soft-foreground"><BedDouble className="size-5" aria-hidden /></span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              In escrow
              <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="What is escrow?" className="rounded-full p-0.5 hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Info className="size-3.5" aria-hidden />
              </button>
            </p>
            <p className="text-xl font-bold tabular-nums">{formatNaira(total)}</p>
            <p className="text-xs text-muted-foreground">
              {plural(escrow.heldCount, 'booking')} held{escrow.nextReleaseAt ? `, first release by ${formatDate(escrow.nextReleaseAt, { day: 'numeric', month: 'short' })}` : ''}
              {escrow.disputedCount ? `. ${formatNaira(escrow.disputedKobo)} is frozen by ${plural(escrow.disputedCount, 'dispute')} and may change` : ''}
            </p>
          </div>
        </div>
        <Link href="/dashboard/lodge-bookings" className="shrink-0 text-sm font-medium text-primary hover:underline">View</Link>
      </div>
      {open ? (
        <p role="note" className="rounded-card bg-soft px-3 py-2 text-xs text-muted-foreground">
          Students pay Quvex first and the money is held safely. It reaches your wallet when the student confirms they got value, or automatically when the release window ends. It is shown after the Quvex fee. Then the normal hold period applies before you can withdraw.
        </p>
      ) : null}
    </Card>
  );
}
