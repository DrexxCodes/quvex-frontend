'use client';

import { Ban, CheckCircle2, Clock, ShieldCheck, TriangleAlert, Undo2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import type { Booking } from '../types';
import { EscrowProgress } from './EscrowProgress';

const DAY = 86_400_000;

interface Copy {
  icon: LucideIcon;
  tone: string;
  title: string;
  text: string;
}

function copyFor(b: Booking): Copy {
  const buyer = b.party === 'buyer';
  const release = b.releaseAt ? formatDate(b.releaseAt) : null;
  switch (b.status) {
    case 'pending_payment': return { icon: Clock, tone: 'bg-soft text-foreground', title: 'Waiting for payment', text: 'Waiting for the payment to be confirmed.' };
    case 'held': return {
      icon: ShieldCheck, tone: 'bg-info-soft text-info',
      title: buyer ? 'Your money is safe in escrow' : 'Paid and held in escrow',
      text: buyer
        ? `Visit the lodge, then confirm.${release ? ` If you do nothing it is released to the agent on ${release}.` : ''}`
        : `The student has paid.${release ? ` The money is released to you on ${release}` : ''} unless a dispute is opened.`,
    };
    case 'disputed': return { icon: TriangleAlert, tone: 'bg-danger-soft text-danger', title: 'Dispute open', text: 'The money is frozen and Quvex will decide. Add notes and photos to help.' };
    case 'released': return {
      icon: CheckCircle2, tone: 'bg-success-soft text-success',
      title: b.resolution === 'admin_partial_refund' ? 'Quvex decided a split' : 'Completed',
      text: b.resolution === 'admin_partial_refund' ? 'See the money below.' : buyer ? 'The agent has been paid.' : 'The money is in your wallet and follows your normal hold period.',
    };
    case 'refunded': return { icon: Undo2, tone: 'bg-purple-soft text-purple', title: 'Refunded', text: buyer ? 'You were refunded in full.' : 'Quvex refunded the student in full.' };
    default: return { icon: Ban, tone: 'bg-soft text-muted-foreground', title: 'Cancelled', text: 'This booking was cancelled. No money was taken.' };
  }
}

/** Where the booking stands: the progress tracker, then one clear message (with the days left before an automatic release). */
export function BookingStatus({ b }: { b: Booking }) {
  const [now] = useState(() => Date.now());
  const c = copyFor(b);
  const Icon = c.icon;
  const daysLeft = b.status === 'held' && b.releaseAt ? Math.max(0, Math.ceil((new Date(b.releaseAt).getTime() - now) / DAY)) : null;
  return (
    <div className="space-y-4 rounded-panel border border-border/60 bg-card p-5 shadow-card">
      <EscrowProgress status={b.status} />
      <div role="status" className={cn('flex items-start gap-3 rounded-card px-4 py-3', c.tone)}>
        <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-semibold">{c.title}</p>
          <p className="mt-0.5 opacity-90">{c.text}</p>
        </div>
        {daysLeft !== null ? <span className="shrink-0 rounded-full bg-background/60 px-2.5 py-1 text-xs font-semibold">{daysLeft === 0 ? 'Releases today' : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`}</span> : null}
      </div>
    </div>
  );
}
