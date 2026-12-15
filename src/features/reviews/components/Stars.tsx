import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

const FIVE = [0, 1, 2, 3, 4] as const;

/** Read-only stars, filled to the exact value (4.3 fills four stars and a bit of the fifth). */
export function Stars({ value, size = 16, className }: { value: number; size?: number; className?: string }) {
  const clamped = Math.max(0, Math.min(5, value));
  const row = (
    <span className="flex w-max">
      {FIVE.map((i) => <Star key={i} aria-hidden="true" style={{ width: size, height: size }} className="shrink-0 fill-current" />)}
    </span>
  );
  return (
    <span role="img" aria-label={`${clamped.toFixed(1)} out of 5 stars`} className={cn('relative inline-flex', className)}>
      <span className="text-border">{row}</span>
      <span className="absolute inset-y-0 left-0 overflow-hidden text-gold" style={{ width: `${(clamped / 5) * 100}%` }}>{row}</span>
    </span>
  );
}
