'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

/** Round stepper. `max` null means no limit (up to 99). Minus at 1 asks to remove only when `onRemove` is given. */
export function QuantityStepper({ value, onChange, max = null, min = 1, onRemove, label = 'Quantity', className }: {
  value: number;
  onChange: (n: number) => void;
  max?: number | null;
  min?: number;
  onRemove?: () => void;
  label?: string;
  className?: string;
}) {
  const cap = Math.min(max ?? 99, 99);
  const atMin = value <= min;
  return (
    <div role="group" aria-label={label} className={cn('inline-flex items-center rounded-full bg-muted', className)}>
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={atMin && !onRemove}
        onClick={() => (atMin ? onRemove?.() : onChange(value - 1))}
        className="tap grid size-10 place-items-center rounded-full transition-colors hover:bg-border disabled:opacity-40"
      >
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <output aria-live="polite" className="min-w-8 text-center text-sm font-semibold tabular-nums">{value}</output>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= cap}
        onClick={() => onChange(value + 1)}
        className="tap grid size-10 place-items-center rounded-full transition-colors hover:bg-border disabled:opacity-40"
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
