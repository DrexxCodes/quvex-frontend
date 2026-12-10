import { formatNaira } from '@/lib/format';
import { cn } from '@/lib/cn';

/** The three itemised parts the agent set, any service fee, and the total the student pays. */
export function PriceBreakdown({ rent, caution, agency, service = 0, total, className }: { rent: number; caution: number; agency: number; service?: number; total: number; className?: string }) {
  const rows: Array<[string, number]> = [['Annual rent', rent]];
  if (caution > 0) rows.push(['Caution fee', caution]);
  if (agency > 0) rows.push(['Agency / legal fee', agency]);
  if (service > 0) rows.push(['Quvex service fee', service]);
  return (
    <dl className={cn('space-y-2 text-sm', className)}>
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="tabular-nums">{formatNaira(v)}</dd></div>
      ))}
      <div className="flex justify-between gap-4 border-t border-border pt-2 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatNaira(total)}</dd></div>
    </dl>
  );
}
