import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import type { UserReferral } from '../types';
import { Facts, SectionTitle } from './Facts';

export function ReferralCard({ r }: { r: UserReferral }) {
  return (
    <Card className="p-4">
      <SectionTitle>Referrals</SectionTitle>
      <Facts
        items={[
          ['Their code', r.code ? <span className="font-mono">{r.code}</span> : 'Not created'],
          ['People referred', r.allTime],
          ['Through current code', r.codeUses],
          ['Referred by', r.referredBy ? <span>{r.referredBy.email} <Badge tone={r.referredBy.counted ? 'success' : 'warning'}>{r.referredBy.counted ? 'Counted' : 'Email not confirmed'}</Badge></span> : 'Nobody'],
        ]}
      />
    </Card>
  );
}
