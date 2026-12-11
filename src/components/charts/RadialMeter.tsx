'use client';

import type { ReactNode } from 'react';
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts';

/** One ring filled to `percent` (0 to 100) with a figure in the middle: the seller's take-home share of sales. */
export function RadialMeter({ percent, color, center, caption, size = 176 }: { percent: number; color: string; center: ReactNode; caption: string; size?: number }) {
  const value = Math.max(0, Math.min(100, percent));
  return (
    <div className="relative mx-auto shrink-0" style={{ width: size, height: size }}>
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: size, height: size }}>
        <RadialBarChart data={[{ name: caption, value }]} innerRadius="72%" outerRadius="100%" startAngle={90} endAngle={-270} barSize={14}>
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar dataKey="value" background={{ fill: 'var(--chart-grid)' }} fill={color} cornerRadius={8} isAnimationActive={false} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        {/* the inner ring is ~72% of the size; keep the text well inside it */}
        <div style={{ maxWidth: size * 0.56 }}>
          <p className="text-2xl font-bold leading-none tabular-nums">{center}</p>
          <p className="mt-1 text-balance text-[11px] leading-tight text-muted-foreground">{caption}</p>
        </div>
      </div>
    </div>
  );
}
