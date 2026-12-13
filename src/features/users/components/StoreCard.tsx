import { Store } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { BadgeTone } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { formatDate, formatNaira } from '@/lib/format';
import type { UserStore } from '../types';
import { Facts, SectionTitle } from './Facts';

const TONE: Record<string, BadgeTone> = { active: 'success', pending: 'warning', suspended: 'warning', banned: 'danger' };

export function StoreCard({ store }: { store: UserStore | null }) {
  if (!store) {
    return (
      <Card className="p-4">
        <SectionTitle>Store</SectionTitle>
        <div className="flex items-center gap-3 text-sm text-muted-foreground"><Store className="size-5" aria-hidden="true" />No store.</div>
      </Card>
    );
  }
  return (
    <Card className="p-4">
      <SectionTitle aside={<Badge tone={TONE[store.status] ?? 'neutral'}>{store.status}</Badge>}>Store</SectionTitle>
      <Facts
        items={[
          ['Name', store.storeName],
          ['Username', `@${store.username}`],
          ['Kind', store.kind.replace('_', ' ')],
          ['Contact', store.contactPhone],
          ['Opened', formatDate(store.createdAt)],
          ['Products', store.products],
          ['Orders received', store.ordersReceived],
          ['Withdrawals', store.withdrawals],
          ['Paid out', formatNaira(store.paidOutKobo)],
          ...(store.statusReason ? ([['Reason', store.statusReason]] as Array<[string, string]>) : []),
          ...(store.suspendedUntil ? ([['Suspended until', formatDate(store.suspendedUntil)]] as Array<[string, string]>) : []),
        ]}
      />
    </Card>
  );
}
