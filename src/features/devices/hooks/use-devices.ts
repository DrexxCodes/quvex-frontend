'use client';

import { useCallback, useEffect, useState } from 'react';
import { errorText, useAuthedApi } from '@/features/orders';
import { currentPushToken } from '@/features/notifications/push';
import { devicesApi } from '../api';
import { sha256Hex } from '../lib/sha256';
import type { DevicesData } from '../types';

/** Loads the devices once, and runs one revoke at a time. `thisPushId` is this browser's own notification device, when it has one. */
export function useDevices() {
  const { run, signedIn } = useAuthedApi();
  const [data, setData] = useState<DevicesData | null>(null);
  const [thisPushId, setThisPushId] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setData(await run((t) => devicesApi.list(t)));
    } catch (e) {
      setError(errorText(e));
    }
  }, [run]);

  useEffect(() => {
    if (!signedIn) return;
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [signedIn, load]);

  // Which notification device is this browser? Hash its push token the way the server does. No token leaves the browser.
  useEffect(() => {
    let alive = true;
    void currentPushToken().then((tok) => (tok ? sha256Hex(tok) : null)).then((id) => alive && setThisPushId(id)).catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  /** Runs a revoke, then refreshes the lists. The id marks which button shows its spinner. */
  const act = useCallback(
    async (id: string, fn: (token: string) => Promise<unknown>) => {
      setBusy(id);
      setError(null);
      try {
        await run(fn);
        await load();
      } catch (e) {
        setError(errorText(e));
      } finally {
        setBusy(null);
      }
    },
    [run, load],
  );

  return {
    data, thisPushId, busy, error,
    revokeSession: (id: string) => act(id, (t) => devicesApi.revokeSession(t, id)),
    revokeOthers: () => act('others', (t) => devicesApi.revokeOthers(t, thisPushId ?? undefined)),
    revokePush: (id: string) => act(id, (t) => devicesApi.revokePush(t, id)),
  };
}
