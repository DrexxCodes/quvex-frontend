'use client';

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS, GRID } from './colors';
import { ChartTooltip } from './ChartTooltip';

export interface TrendSeries {
  key: string;
  label: string;
  color: string;
}

/** Area chart over time (sales). The first series is drawn on top; `format` turns raw numbers into text for the axis and tooltip. */
export function TrendChart({ data, series, xKey, format, axisFormat, xLabel, height = 260 }: {
  data: Array<Record<string, number | string>>;
  series: TrendSeries[];
  xKey: string;
  format: (value: number, key: string) => string;
  axisFormat: (value: number) => string;
  xLabel: (x: string) => string;
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height} initialDimension={{ width: 320, height }}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`trend-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: s.color, stopOpacity: i === 0 ? 0.28 : 0.1 }} />
              <stop offset="100%" style={{ stopColor: s.color, stopOpacity: 0 }} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="3 4" />
        <XAxis dataKey={xKey} tickFormatter={(v: string) => xLabel(v)} tick={{ fill: AXIS, fontSize: 12 }} tickLine={false} axisLine={false} minTickGap={28} />
        <YAxis tickFormatter={(v: number) => axisFormat(v)} tick={{ fill: AXIS, fontSize: 12 }} tickLine={false} axisLine={false} width={48} allowDecimals={false} />
        <Tooltip cursor={{ stroke: GRID }} content={(p) => <ChartTooltip active={p.active} payload={p.payload} label={p.label} format={format} heading={(l) => xLabel(String(l))} />} />
        {[...series].reverse().map((s) => (
          <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2} fill={`url(#trend-${s.key})`} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
