import type { ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

export interface DataTable {
  caption: string;
  head: string[];
  rows: Array<Array<string | number>>;
}

/**
 * The frame every chart sits in: title, one line of context, the chart, and a screen-reader table with the same numbers
 * (a picture of a chart is not readable by assistive tech, the table is).
 */
export function ChartCard({ title, subtitle, action, table, className, children }: { title: string; subtitle?: string; action?: ReactNode; table?: DataTable; className?: string; children: ReactNode }) {
  return (
    <Card className={cn('flex min-w-0 flex-col gap-4 p-4 sm:p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold leading-tight">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      <div role="img" aria-label={table?.caption ?? title} className="min-w-0">
        {children}
      </div>
      {table ? (
        <table className="sr-only">
          <caption>{table.caption}</caption>
          <thead>
            <tr>{table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
          </thead>
          <tbody>
            {table.rows.map((r, i) => (
              <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </Card>
  );
}
