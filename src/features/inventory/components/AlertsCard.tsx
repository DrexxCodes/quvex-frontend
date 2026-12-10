'use client';

import { BellRing, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthedApi } from '@/features/orders';
import { formatDate } from '@/lib/format';
import { inventoryApi } from '../api';
import type { LowStockAlert } from '../types';

/** Open low-stock alerts. Each shows once per crossing: it clears when the seller restocks above the threshold. */
export function AlertsCard({ limit = 4 }: { limit?: number }) {
  const { run, signedIn } = useAuthedApi();
  const [alerts, setAlerts] = useState<LowStockAlert[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!signedIn) return;
    run((t) => inventoryApi.alerts(t))
      .then(setAlerts)
      .catch(() => setFailed(true));
  }, [signedIn, run]);

  return (
    <Card className="space-y-3 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold"><BellRing className="size-4 text-warning" aria-hidden="true" />Low stock</h2>
        <Link href="/dashboard/inventory" className="text-sm font-medium text-primary hover:underline">Open inventory</Link>
      </div>
      {alerts === null && !failed ? <Skeleton className="h-16 w-full" /> : null}
      {failed ? <p className="text-sm text-muted-foreground">Could not load alerts.</p> : null}
      {alerts?.length === 0 ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><CheckCircle2 className="size-4 text-success" aria-hidden="true" />Everything is above its limit.</p> : null}
      <ul className="divide-y divide-border/60">
        {alerts?.slice(0, limit).map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className="min-w-0">
              <span className="block truncate font-medium">{a.title}</span>
              <span className="block truncate text-xs text-muted-foreground">{a.variationLabel ? `${a.variationLabel} · ` : ''}since {formatDate(a.createdAt, { day: 'numeric', month: 'short' })}</span>
            </span>
            <span className="shrink-0 text-right"><span className="font-semibold text-warning">{a.quantity} left</span><span className="block text-xs text-muted-foreground">limit {a.threshold}</span></span>
          </li>
        ))}
      </ul>
      {alerts && alerts.length > limit ? <p className="text-xs text-muted-foreground">and {alerts.length - limit} more</p> : null}
    </Card>
  );
}
