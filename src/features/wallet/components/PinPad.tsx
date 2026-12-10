'use client';

import { Delete } from 'lucide-react';
import { useEffect } from 'react';
import { cn } from '@/lib/cn';

export interface PinPadProps {
  value: string;
  onChange: (pin: string) => void;
  /** 4 or 6 digits */
  length: 4 | 6;
  disabled?: boolean;
  invalid?: boolean;
  label: string;
  /** Called once when the last digit is entered. */
  onComplete?: (pin: string) => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

/** On-screen number pad with masked dots. Also reacts to the keyboard while it is on screen. The PIN never goes in an input, so no browser stores it. */
export function PinPad({ value, onChange, length, disabled, invalid, label, onComplete }: PinPadProps) {
  function press(d: string) {
    if (disabled || value.length >= length) return;
    const next = value + d;
    onChange(next);
    if (next.length === length) onComplete?.(next);
  }
  const back = () => !disabled && onChange(value.slice(0, -1));

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (disabled || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') back();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const keyClass = 'grid h-14 place-items-center rounded-card bg-muted text-xl font-semibold tabular-nums outline-none transition-colors hover:bg-border focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 active:scale-95';
  return (
    <div className="mx-auto w-full max-w-xs space-y-5">
      <div role="status" aria-label={`${label}: ${value.length} of ${length} digits entered`} className={cn('flex justify-center gap-3', invalid && 'animate-pulse')}>
        {Array.from({ length }, (_, i) => (
          <span key={i} aria-hidden className={cn('size-3.5 rounded-full border-2 transition-colors', i < value.length ? 'border-primary bg-primary' : 'border-border', invalid && 'border-danger')} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {KEYS.map((k) => (
          <button key={k} type="button" disabled={disabled} className={keyClass} onClick={() => press(k)} aria-label={k}>{k}</button>
        ))}
        <span />
        <button type="button" disabled={disabled} className={keyClass} onClick={() => press('0')} aria-label="0">0</button>
        <button type="button" disabled={disabled || value.length === 0} className={keyClass} onClick={back} aria-label="Delete last digit"><Delete className="size-5" aria-hidden /></button>
      </div>
    </div>
  );
}
