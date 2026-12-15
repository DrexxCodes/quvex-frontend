import { Home, MapPin } from 'lucide-react';
import Image from 'next/image';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { formatNaira } from '@/lib/format';
import type { Booking } from '../types';
import { EscrowBadge } from './EscrowBadge';

/** The top card of a booking: photo, status, the lodge, its number and location, and what was paid. */
export function BookingHeader({ b }: { b: Booking }) {
  return (
    <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
      <span className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl bg-muted sm:aspect-square sm:size-28 lg:size-32">
        {b.coverUrl ? <Image src={b.coverUrl} alt="" fill sizes="(min-width: 1024px) 128px, (min-width: 640px) 112px, 100vw" className="object-cover" /> : <span className="grid size-full place-items-center text-muted-foreground"><Home className="size-8" aria-hidden="true" /></span>}
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <EscrowBadge status={b.status} />
          {b.refundStatus === 'failed' && b.party === 'admin' ? <Badge tone="danger">Refund failed</Badge> : null}
          <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs text-muted-foreground">{b.number}</span>
        </div>
        <h1 className="text-balance text-xl font-bold tracking-tight sm:text-2xl">{b.title}</h1>
        <p className="flex items-start gap-1.5 text-sm text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" /><span>{b.listing.location}</span></p>
      </div>
      <div className="flex items-baseline justify-between gap-2 border-t border-border pt-3 sm:block sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0 sm:text-right">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{b.status === 'pending_payment' ? 'To pay' : 'Total paid'}</p>
        <p className="text-2xl font-bold tabular-nums tracking-tight">{formatNaira(b.totalKobo)}</p>
      </div>
    </Card>
  );
}
