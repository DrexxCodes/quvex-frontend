import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';
import { ORDER_STATUS, REFUND_STATUS, TRACK_STEPS } from '../constants';
import type { OrderStatus, RefundStatus } from '../types';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const s = ORDER_STATUS[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function RefundStatusBadge({ status }: { status: RefundStatus }) {
  const s = REFUND_STATUS[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

const rank = (s: OrderStatus) => {
  if (s === 'completed') return TRACK_STEPS.length - 1;
  const i = TRACK_STEPS.findIndex((x) => x.status === s);
  return i;
};

/** Paid, preparing, on the way, delivered. Hidden for orders that ended another way (cancelled, refunded). */
export function OrderTracker({ status }: { status: OrderStatus }) {
  const at = rank(status);
  if (at < 0) return null;
  return (
    <ol className="flex items-center" aria-label="Order progress">
      {TRACK_STEPS.map((s, i) => {
        const done = i <= at;
        return (
          <li key={s.status} aria-current={i === at ? 'step' : undefined} className="flex flex-1 flex-col items-center gap-1.5 text-center first:items-start last:items-end">
            <span className="flex w-full items-center">
              <span className={cn('h-0.5 flex-1', i === 0 ? 'bg-transparent' : done ? 'bg-primary' : 'bg-border')} />
              <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold', done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>{done ? <Check className="size-3.5" aria-hidden="true" /> : i + 1}</span>
              <span className={cn('h-0.5 flex-1', i === TRACK_STEPS.length - 1 ? 'bg-transparent' : i < at ? 'bg-primary' : 'bg-border')} />
            </span>
            <span className={cn('text-[11px] font-medium', done ? 'text-foreground' : 'text-muted-foreground')}>{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
