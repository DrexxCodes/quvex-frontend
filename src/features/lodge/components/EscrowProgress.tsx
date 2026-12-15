import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { EscrowStatus } from '../types';

const STEPS = ['Paid', 'Held in escrow', 'Released'] as const;

/** How far the money has come: paid, held safely, released. Hidden for bookings that ended without a release (cancelled, refunded). */
export function EscrowProgress({ status }: { status: EscrowStatus }) {
  if (status === 'cancelled' || status === 'refunded') return null;
  // index of the step in progress; steps before it are done
  const current = status === 'pending_payment' ? 0 : status === 'released' ? STEPS.length : 1;
  const frozen = status === 'disputed';
  return (
    <ol aria-label="Booking progress" className="flex items-start">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="relative flex flex-1 flex-col items-center gap-1.5 text-center">
            {i > 0 ? <span aria-hidden="true" className={cn('absolute right-1/2 top-3.5 h-0.5 w-full -translate-y-1/2', i <= current ? 'bg-primary' : 'bg-border')} /> : null}
            <span aria-current={active ? 'step' : undefined} className={cn('relative grid size-7 place-items-center rounded-full border-2 text-xs font-semibold', done ? 'border-primary bg-primary text-primary-foreground' : active ? (frozen ? 'border-danger bg-danger-soft text-danger' : 'border-primary bg-card text-primary ring-4 ring-primary/15') : 'border-border bg-card text-muted-foreground')}>
              {done ? <Check className="size-4" aria-hidden="true" /> : i + 1}
            </span>
            <span className={cn('text-xs', done || active ? 'font-medium text-foreground' : 'text-muted-foreground')}>{active && frozen ? 'Frozen by dispute' : label}</span>
          </li>
        );
      })}
    </ol>
  );
}
