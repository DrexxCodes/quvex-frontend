import { BellOff, Monitor, Smartphone } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { formatDate } from '@/lib/format';
import { deviceLabel, isMobileDevice } from '../lib/device-label';
import type { UserDevice } from '../types';
import { SectionTitle } from './Facts';

/** The most devices one person keeps with notifications on. Mirrors MAX_DEVICES on the server. */
const MAX = 5;

export function DevicesCard({ devices }: { devices: UserDevice[] | null }) {
  return (
    <Card className="p-4">
      <SectionTitle aside={devices ? <span className="text-xs text-muted-foreground">{devices.length} of {MAX}</span> : null}>Notification devices</SectionTitle>
      {devices === null ? (
        <p className="text-sm text-muted-foreground">Push is not set up on the server, so devices are not recorded.</p>
      ) : !devices.length ? (
        <div className="flex items-center gap-3 text-sm text-muted-foreground"><BellOff className="size-5" aria-hidden="true" />Notifications are off on every device.</div>
      ) : (
        <ul className="divide-y divide-border/60">
          {devices.map((d) => {
            const Icon = isMobileDevice(d.userAgent) ? Smartphone : Monitor;
            return (
              <li key={d.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{deviceLabel(d.userAgent)}</span>
                  <span className="block truncate text-xs text-muted-foreground">{d.lastSeenAt ? `Active ${formatDate(d.lastSeenAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}` : 'Never seen'} · …{d.tokenTail}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
