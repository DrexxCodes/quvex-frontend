import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import type { Booking } from '../types';

export const roleLabel = (r: string | null) => (r === 'buyer' ? 'Student' : r === 'seller' ? 'Agent' : r === 'admin' ? 'Quvex' : 'System');
const when = (iso: string) => formatDate(iso, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** Everything that happened, newest first. The latest event is highlighted. */
export function BookingTimeline({ events }: { events: Booking['events'] }) {
  return (
    <Card className="space-y-4">
      <h2 className="font-semibold tracking-tight">Timeline</h2>
      <ol className="space-y-4 border-l-2 border-border pl-5">
        {[...events].reverse().map((e, i) => (
          <li key={e.id} className="relative text-sm">
            <span aria-hidden="true" className={cn('absolute top-1 -left-[1.6rem] size-3 rounded-full', i === 0 ? 'bg-primary ring-4 ring-primary/20' : 'bg-border')} />
            <p className={i === 0 ? 'font-medium' : 'text-muted-foreground'}>{e.message}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{roleLabel(e.actorRole)} · {when(e.createdAt)}</p>
          </li>
        ))}
      </ol>
    </Card>
  );
}
