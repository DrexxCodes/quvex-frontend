import { Lock, MessageCircle, Phone } from 'lucide-react';
import { Avatar } from '@/components/avatars';
import { Card } from '@/components/ui/Card';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import type { Booking } from '../types';

const waLink = (n: string) => `https://wa.me/${n.replace(/\D/g, '').replace(/^0/, '234')}`;
const pill = 'tap inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors';

/** The other side of the booking: the agent for a student, the student for the agent (and the admin sees both). */
export function PartyCard({ b, paid }: { b: Booking; paid: boolean }) {
  const isBuyer = b.party === 'buyer';
  const name = isBuyer ? b.agent.storeName : b.buyer.name;
  return (
    <Card className="space-y-4">
      <h2 className="font-semibold tracking-tight">{isBuyer ? 'The agent' : 'The student'}</h2>
      <div className="flex items-center gap-3">
        {/* The agent's own logo when they have one, otherwise the same generated picture used everywhere else for that store or student. */}
        {isBuyer ? <Avatar seed={b.agent.username} kind="seller" src={b.agent.logoUrl} size={48} alt={`${name} logo`} /> : <Avatar seed={b.buyer.email} size={48} alt="" />}
        <div className="min-w-0 text-sm">
          <p className="flex flex-wrap items-center gap-2 font-semibold">{name}{isBuyer ? <VerifiedBadge kind={b.agent.badge} compact /> : null}</p>
          <p className="truncate text-muted-foreground">{isBuyer ? `@${b.agent.username}` : b.buyer.email}</p>
        </div>
      </div>
      {isBuyer ? (
        paid && b.agent.phone ? (
          <div className="grid grid-cols-2 gap-2">
            <a className={`${pill} bg-primary text-primary-foreground hover:bg-primary-hover`} href={`tel:${b.agent.phone}`}><Phone className="size-4" aria-hidden="true" />Call</a>
            {b.agent.whatsapp ? <a className={`${pill} bg-primary-soft text-primary-soft-foreground hover:brightness-95`} href={waLink(b.agent.whatsapp)} target="_blank" rel="noreferrer"><MessageCircle className="size-4" aria-hidden="true" />WhatsApp</a> : null}
          </div>
        ) : (
          <p className="flex items-start gap-2 rounded-card bg-soft px-3 py-2 text-sm text-muted-foreground"><Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />Contact details appear once your payment is in escrow.</p>
        )
      ) : (
        <div className="space-y-2">
          <a className={`${pill} w-full bg-primary text-primary-foreground hover:bg-primary-hover`} href={`tel:${b.buyer.phone}`}><Phone className="size-4" aria-hidden="true" />{b.buyer.phone}</a>
          {b.party === 'admin' ? <p className="text-sm text-muted-foreground">Agent: {b.agent.storeName} · {b.agent.phone ?? 'no phone'}</p> : null}
        </div>
      )}
    </Card>
  );
}
