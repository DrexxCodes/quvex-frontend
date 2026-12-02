import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

const tones = {
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  neutral: 'bg-neutral-soft text-neutral',
  purple: 'bg-purple-soft text-purple',
  gold: 'bg-gold-soft text-gold',
} as const;

export type BadgeTone = keyof typeof tones;

/** Status chip. Pair it with a text label (and an icon where useful), never colour alone. */
export function Badge({ tone = 'neutral', className, ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium', tones[tone], className)}
      {...props}
    />
  );
}
