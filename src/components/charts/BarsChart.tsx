'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS, GRID } from './colors';
import { ChartTooltip } from './ChartTooltip';

/** Vertical bars over time (orders per day). Whole numbers only on the value axis. */
export function BarsChart({ data, xKey, valueKey, label, color, format, xLabel, height = 220 }: {
  data: Array<Record<string, number | string>>;
  xKey: string;
  valueKey: string;
  label: string;
  color: string;
  format: (value: number, key: string) => string;
  xLabel: (x: string) => string;
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height} initialDimension={{ width: 320, height }}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="3 4" />
        <XAxis dataKey={xKey} tickFormatter={(v: string) => xLabel(v)} tick={{ fill: AXIS, fontSize: 12 }} tickLine={false} axisLine={false} minTickGap={28} />
        <YAxis tick={{ fill: AXIS, fontSize: 12 }} tickLine={false} axisLine={false} width={32} allowDecimals={false} />
        <Tooltip cursor={{ fill: GRID, opacity: 0.5 }} content={(p) => <ChartTooltip active={p.active} payload={p.payload} label={p.label} format={format} heading={(l) => xLabel(String(l))} />} />
        <Bar dataKey={valueKey} name={label} fill={color} radius={[6, 6, 0, 0]} maxBarSize={28} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
