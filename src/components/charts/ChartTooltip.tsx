'use client';

import type { ReactNode } from 'react';

interface Entry {
  name?: string | number | undefined;
  value?: unknown;
  color?: string | undefined;
  dataKey?: unknown;
}

/** Themed tooltip: card surface, a swatch AND the series name, so colour is never the only cue. */
export function ChartTooltip({ active, payload, label, format, heading }: { active?: boolean | undefined; payload?: readonly Entry[] | undefined; label?: ReactNode; format: (value: number, key: string) => string; heading?: (label: ReactNode) => ReactNode }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-card-foreground shadow-float">
      {label !== undefined ? <p className="mb-1 font-medium">{heading ? heading(label) : label}</p> : null}
      <ul className="space-y-0.5">
        {payload.map((p) => (
          <li key={String(p.dataKey ?? p.name)} className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-sm" style={{ background: p.color }} />
            <span className="text-muted-foreground">{p.name}</span>
            <span className="ml-auto pl-3 font-semibold tabular-nums">{format(Number(p.value ?? 0), String(p.dataKey ?? ''))}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
