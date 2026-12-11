import { cn } from '@/lib/cn';
import { weekdayOf } from '../lib/ref';
import type { DayCount } from '../types';

/** Signups per day for the last 7 days, as plain bars (no chart library, so nothing extra to load). */
export function Last7Chart({ days, className }: { days: DayCount[]; className?: string }) {
  const max = Math.max(1, ...days.map((d) => d.signups));
  const sum = days.reduce((s, d) => s + d.signups, 0);
  return (
    <figure className={cn('space-y-2', className)}>
      <figcaption className="text-xs text-muted-foreground">Signups in the last 7 days: <span className="font-semibold text-foreground">{sum}</span></figcaption>
      <ol className="grid h-36 grid-cols-7 items-end gap-2" aria-label="Signups per day, last 7 days">
        {days.map((d, i) => (
          <li key={d.day} className="flex h-full min-w-0 flex-col items-center justify-end gap-1" aria-label={`${weekdayOf(d.day)}: ${d.signups}`}>
            <span className="text-xs font-medium tabular-nums">{d.signups}</span>
            <span className={cn('w-full rounded-t-lg', d.signups ? (i === days.length - 1 ? 'bg-primary' : 'bg-primary/60') : 'bg-muted')} style={{ height: `${Math.max(4, (d.signups / max) * 100)}%` }} />
            <span className="text-[11px] text-muted-foreground">{weekdayOf(d.day)}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
