'use client';

import { BellRing, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useDevices } from '../hooks/use-devices';
import { DeviceRow } from './DeviceRow';

/** Settings card: where this account is logged in, and which devices get its notifications. Anything strange can be cut off. */
export function DevicesCard() {
  const { data, thisPushId, busy, error, revokeSession, revokeOthers, revokePush } = useDevices();
  const others = data?.sessions.filter((s) => !s.current).length ?? 0;

  return (
    <Card className="space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight"><ShieldAlert className="size-5 text-muted-foreground" aria-hidden />Devices</h2>
        <p className="text-sm text-muted-foreground">Sign out any device you do not recognise. It loses access to your account straight away.</p>
      </div>

      {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
      {!data && !error ? <div className="space-y-2" aria-busy="true"><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /></div> : null}

      {data ? (
        <>
          <section className="space-y-2" aria-labelledby="devices-logged-in">
            <div className="flex items-center justify-between gap-3">
              <h3 id="devices-logged-in" className="text-sm font-medium">Logged in</h3>
              {others > 0 ? <Button size="sm" variant="outline" loading={busy === 'others'} onClick={() => void revokeOthers()}>Sign out all others</Button> : null}
            </div>
            {data.sessions.length ? (
              <ul className="space-y-2">
                {data.sessions.map((s) => (
                  <DeviceRow key={s.id} userAgent={s.userAgent} detail={s.ip} when={s.lastActiveAt} current={s.current} revokeLabel="Sign out" busy={busy === s.id} onRevoke={() => void revokeSession(s.id)} />
                ))}
              </ul>
            ) : <p className="text-sm text-muted-foreground">No logged-in devices found.</p>}
          </section>

          <section className="space-y-2" aria-labelledby="devices-notify">
            <h3 id="devices-notify" className="flex items-center gap-2 text-sm font-medium"><BellRing className="size-4 text-muted-foreground" aria-hidden />Receiving your notifications</h3>
            {!data.pushAvailable ? <p className="text-sm text-muted-foreground">Push notifications are not set up on this server.</p> : data.pushDevices.length ? (
              <>
                <ul className="space-y-2">
                  {data.pushDevices.map((d) => (
                    <DeviceRow key={d.id} userAgent={d.userAgent} detail={`…${d.tokenTail}`} when={d.lastSeenAt} current={d.id === thisPushId || d.thisSession} revokeLabel="Remove" busy={busy === d.id} onRevoke={() => void revokePush(d.id)} />
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground">Removing a device stops notifications going to it. If it is still logged in, it can switch them on again, so sign it out above as well.</p>
              </>
            ) : <p className="text-sm text-muted-foreground">No device is receiving your notifications. Turn them on from the Notifications page.</p>}
          </section>
        </>
      ) : null}
    </Card>
  );
}
