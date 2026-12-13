'use client';

import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { notificationsApi } from '../api';
import type { PushStatus } from '../types';

/** The first thing to look at when pushes do not arrive: is Firebase set up on the server, can it reach Firestore, how many devices are signed up. */
export function AdminStatus({ refreshKey }: { refreshKey: number }) {
  const { run, signedIn } = useAuthedApi();
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setStatus(await run((t) => notificationsApi.status(t)));
      setError(null);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }, [run]);

  useEffect(() => {
    if (!signedIn) return;
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [signedIn, load, refreshKey]);

  const ok = status?.configured && status.firestore === 'ok';
  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold">Push status</h2>
          {status ? <Badge tone={ok ? 'success' : 'danger'}>{ok ? 'Working' : 'Needs attention'}</Badge> : null}
        </div>
        <Button variant="ghost" size="sm" loading={busy} onClick={() => void load()} aria-label="Check again"><RefreshCw className="size-4" aria-hidden="true" /></Button>
      </div>
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      {!status && !error ? <Skeleton className="h-16 rounded-card" /> : null}
      {status && !ok ? <p role="alert" className="text-sm text-danger">{status.firestore}</p> : null}
      {status?.devices ? (
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {([['Devices on', status.devices.total], ['Buyers', status.devices.buyers], ['Sellers', status.devices.sellers], ['Admins', status.devices.staff]] as const).map(([label, n]) => (
            <div key={label} className="rounded-card bg-muted/60 p-3"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-2xl font-bold tabular-nums">{n}</dd></div>
          ))}
        </dl>
      ) : null}
      {status?.projectId ? <p className="text-xs text-muted-foreground">Firebase project: {status.projectId}</p> : null}
    </Card>
  );
}
