'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { WEEKDAYS, dayLabel, monthGrid, monthLabel, shiftMonth } from '@/lib/calendar-math';
import { cn } from '@/lib/cn';
import { formatNaira, lagosDay } from '@/lib/format';
import { DAY_STATE } from '../constants';
import type { Calendar, CalendarDay, DayState } from '../types';

/** ₦12.5k, ₦1.2M: short enough for a calendar cell. */
export function compactNaira(kobo: number): string {
  const n = Math.abs(kobo) / 100;
  const sign = kobo < 0 ? '-' : '';
  if (n >= 1_000_000) return `${sign}₦${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${sign}₦${(n / 1_000).toFixed(n >= 100_000 ? 0 : 1).replace(/\.0$/, '')}k`;
  return `${sign}₦${Math.round(n)}`;
}

/** The amount a day cell should show: what is still yours to act on, otherwise what the day netted. */
const cellAmount = (d: CalendarDay) => (d.state === 'withdrawn' ? d.withdrawnKobo : d.state === 'pending' ? d.pendingKobo + d.heldKobo : d.state === 'withdrawable' ? d.withdrawableKobo : d.netKobo);
const LETTER: Record<DayState, string> = { withdrawable: 'W', pending: 'P', partial: 'Pt', withdrawn: 'Wd', frozen: 'F' };

export function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground" aria-label="What the colours mean">
      {(Object.keys(DAY_STATE) as DayState[]).map((s) => (
        <li key={s} className="inline-flex items-center gap-1.5"><span className={cn('size-2.5 rounded-full', DAY_STATE[s].dot)} aria-hidden />{DAY_STATE[s].label}</li>
      ))}
    </ul>
  );
}

/** One month of sale days, Monday first. A day with sales opens its sheet. One backend request per month. */
export function SalesCalendar({ month, onMonth, data, loading, error, onSelect }: { month: string; onMonth: (m: string) => void; data: Calendar | null; loading: boolean; error: string | null; onSelect: (day: string) => void }) {
  const today = lagosDay(new Date());
  const byDay = new Map((data?.days ?? []).map((d) => [d.day, d]));
  const thisMonth = today.slice(0, 7);

  return (
    <Card className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous month" onClick={() => onMonth(shiftMonth(month, -1))} className="grid size-10 place-items-center rounded-full hover:bg-muted"><ChevronLeft className="size-5" /></button>
        <div className="text-center">
          <h2 className="font-semibold" aria-live="polite">{monthLabel(month)}</h2>
          {data ? <p className="text-xs text-muted-foreground">Sales {formatNaira(data.summary.salesKobo)}</p> : null}
        </div>
        <button type="button" aria-label="Next month" disabled={month >= thisMonth} onClick={() => onMonth(shiftMonth(month, 1))} className="grid size-10 place-items-center rounded-full hover:bg-muted disabled:opacity-30"><ChevronRight className="size-5" /></button>
      </div>

      {data?.viewOnly.blocked || data?.viewOnly.payoutDateFreeze || data?.viewOnly.pinLockedUntil ? (
        <p role="status" className="rounded-card bg-warning-soft px-3 py-2 text-sm text-warning">
          {data.viewOnly.payoutDateFreeze ? `Withdrawals are paused: ${data.viewOnly.payoutDateFreeze.reason}${data.viewOnly.payoutDateFreeze.resumesOn ? `. They resume on ${dayLabel(data.viewOnly.payoutDateFreeze.resumesOn)}.` : '.'}` : data.viewOnly.blocked?.message ?? 'Withdrawals are locked after too many wrong PINs.'}
        </p>
      ) : null}
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}

      <div role="grid" aria-label={`Sales in ${monthLabel(month)}`} aria-busy={loading} className="grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAYS.map((w) => <div key={w} role="columnheader" className="pb-1 text-xs text-muted-foreground">{w}</div>)}
        {loading && !data
          ? Array.from({ length: 35 }, (_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)
          : monthGrid(month).flat().map((d, i) => {
              if (!d) return <span key={`pad-${i}`} />;
              const info = byDay.get(d);
              const state = info?.state ?? null;
              const num = Number(d.slice(8, 10));
              const cls = cn('relative flex h-14 flex-col items-center justify-center rounded-xl text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring', d === today && 'ring-1 ring-primary');
              if (!info || !state) return <div key={d} role="gridcell" aria-label={`${dayLabel(d, true)}, no sales`} className={cn(cls, 'text-muted-foreground/70')}>{num}</div>;
              return (
                <button key={d} type="button" role="gridcell" onClick={() => onSelect(d)} aria-label={`${dayLabel(d, true)}: ${DAY_STATE[state].label}, ${formatNaira(cellAmount(info))}`} className={cn(cls, DAY_STATE[state].cell, 'font-medium transition-transform active:scale-95')}>
                  <span className="absolute right-1 top-0.5 text-[9px] font-bold opacity-70" aria-hidden>{LETTER[state]}</span>
                  <span className="tabular-nums">{num}</span>
                  <span className="text-[10px] tabular-nums leading-tight">{compactNaira(cellAmount(info))}</span>
                </button>
              );
            })}
      </div>
      <Legend />
    </Card>
  );
}
