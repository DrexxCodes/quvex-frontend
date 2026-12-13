import { Badge } from '@/components/ui/Badge';
import type { BadgeTone } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { formatDate, plural } from '@/lib/format';
import type { UserProfile } from '../types';
import { Facts, SectionTitle } from './Facts';

const when = (iso: string | null) => (iso ? formatDate(iso, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Never');
export const ROLE: Record<UserProfile['role'], { label: string; tone: BadgeTone }> = { user: { label: 'Buyer', tone: 'neutral' }, seller: { label: 'Seller', tone: 'info' }, admin: { label: 'Admin', tone: 'purple' } };

export function ProfileCard({ p }: { p: UserProfile }) {
  return (
    <Card className="p-4">
      <SectionTitle aside={<Badge tone={ROLE[p.role].tone}>{ROLE[p.role].label}</Badge>}>Profile</SectionTitle>
      <Facts
        items={[
          ['Name', p.fullName],
          ['Email', p.email],
          ['Email confirmed', p.emailConfirmedAt ? <Badge tone="success">Yes</Badge> : <Badge tone="warning">Not yet</Badge>],
          ['Phone', p.phone],
          ['Location', p.location],
          ['Badge', p.badge ? <VerifiedBadge kind={p.badge} compact /> : 'None'],
          ['Joined', formatDate(p.joinedAt)],
          ['Last sign-in', when(p.lastSignInAt)],
          ['Signs in with', p.signInMethods.length ? p.signInMethods.join(', ') : '—'],
          ['Orders placed', p.ordersPlaced],
          ...(p.admin ? ([['Admin access', p.admin.isSuper ? 'Super admin' : `${p.admin.active ? 'On' : 'Switched off'}, ${plural(p.admin.scopes, 'permission')}`]] as Array<[string, string]>) : []),
        ]}
      />
    </Card>
  );
}
