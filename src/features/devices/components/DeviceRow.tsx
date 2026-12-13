import { Laptop, Smartphone, Tablet } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { describeDevice, lastActive } from '../lib/describe-device';

const ICONS = { phone: Smartphone, tablet: Tablet, computer: Laptop } as const;

/** One device: name, where and when it was last used, "This device" badge, and a revoke button for the others. */
export function DeviceRow({ userAgent, detail, when, current, revokeLabel, busy, onRevoke }: {
  userAgent: string | null;
  detail?: string | null;
  when: string | null;
  current: boolean;
  revokeLabel: string;
  busy: boolean;
  onRevoke: () => void;
}) {
  const { title, kind } = describeDevice(userAgent);
  const Icon = ICONS[kind];
  return (
    <li className="flex items-center gap-3 rounded-card bg-soft px-3 py-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"><Icon className="size-5" aria-hidden /></span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          <span className="truncate">{title}</span>
          {current ? <Badge tone="success">This device</Badge> : null}
        </p>
        <p className="truncate text-xs text-muted-foreground">{[detail, `Active ${lastActive(when)}`].filter(Boolean).join(' · ')}</p>
      </div>
      {current ? null : <Button size="sm" variant="danger" loading={busy} onClick={onRevoke}>{revokeLabel}</Button>}
    </li>
  );
}
