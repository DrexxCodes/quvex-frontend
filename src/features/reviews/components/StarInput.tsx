'use client';

import { Star } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';
import { STAR_LABELS } from '../constants';

/** Pick 1 to 5 stars. Tap, or use the arrow keys. Shows what the number means ("Very good") underneath. */
export function StarInput({ value, onChange, disabled = false }: { value: number; onChange: (n: number) => void; disabled?: boolean }) {
  const [hover, setHover] = useState(0);
  const group = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const shown = hover || value;

  function onKey(e: KeyboardEvent<HTMLButtonElement>, n: number) {
    const next = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? Math.min(5, n + 1) : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? Math.max(1, n - 1) : null;
    if (next === null) return;
    e.preventDefault();
    onChange(next);
    group.current?.querySelectorAll<HTMLButtonElement>('button')[next - 1]?.focus();
  }

  return (
    <div className="space-y-1.5">
      <div ref={group} role="radiogroup" aria-labelledby={labelId} onMouseLeave={() => setHover(0)} className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} ${n === 1 ? 'star' : 'stars'}, ${STAR_LABELS[n - 1]}`}
            tabIndex={value === n || (!value && n === 1) ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            onKeyDown={(e) => onKey(e, n)}
            className="tap grid place-items-center rounded-lg p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
          >
            <Star aria-hidden="true" className={cn('size-9 transition-colors', n <= shown ? 'fill-gold text-gold' : 'text-border')} />
          </button>
        ))}
      </div>
      <p id={labelId} className="min-h-5 text-sm text-muted-foreground" aria-live="polite">{shown ? STAR_LABELS[shown - 1] : 'Tap a star to rate'}</p>
    </div>
  );
}
