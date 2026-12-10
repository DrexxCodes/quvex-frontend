'use client';

import type { ReactNode } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { colorAt } from './colors';
import { ChartTooltip } from './ChartTooltip';

export interface Slice {
  name: string;
  value: number;
}

/** Donut with a centre figure and a written legend (name, value, share) beside it: the legend carries the meaning, colour only helps. */
export function DonutChart({ slices, format, center, valueLabel = 'Total', size = 176 }: { slices: Slice[]; format: (value: number) => string; center: ReactNode; valueLabel?: string; size?: number }) {
  const total = slices.reduce((n, s) => n + s.value, 0);
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: size, height: size }}>
          <PieChart>
            <Tooltip content={(p) => <ChartTooltip active={p.active} payload={p.payload?.map((x) => ({ ...x, color: x.payload?.fill }))} format={(v) => format(v)} />} />
            <Pie data={slices} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="100%" paddingAngle={slices.length > 1 ? 2 : 0} stroke="none" isAnimationActive={false}>
              {slices.map((s, i) => <Cell key={s.name} fill={colorAt(i)} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-lg font-bold leading-none tabular-nums">{center}</p>
            <p className="mt-1 text-xs text-muted-foreground">{valueLabel}</p>
          </div>
        </div>
      </div>
      <ul className="w-full min-w-0 flex-1 space-y-2 text-sm">
        {slices.map((s, i) => (
          <li key={s.name} className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-sm" style={{ background: colorAt(i) }} />
            <span className="min-w-0 flex-1 truncate">{s.name}</span>
            <span className="tabular-nums text-muted-foreground">{format(s.value)}</span>
            <span className="w-11 text-right font-medium tabular-nums">{total ? `${Math.round((s.value / total) * 100)}%` : '0%'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
