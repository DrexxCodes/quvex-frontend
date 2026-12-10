'use client';

import { useCallback, useEffect, useState } from 'react';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { notificationsApi } from '../api';
import { currentPushToken, disablePush, enablePush, pushSupported } from '../push';
import type { PushState } from '../push';

/** Browser push for this device. Turning it on registers the token with the backend; turning it off removes it there too. */
export function usePush() {
  const { run, signedIn } = useAuthedApi();
  const [state, setState] = useState<PushState>('unsupported');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      if (!pushSupported()) return setState('unsupported');
      setState(Notification.permission === 'denied' ? 'denied' : Notification.permission === 'granted' ? 'on' : 'off');
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // keep the stored token fresh: FCM rotates tokens, and a shared phone changes hands
  useEffect(() => {
    if (!signedIn || state !== 'on') return;
    void currentPushToken().then(async (tok) => {
      if (tok) await run((t) => notificationsApi.registerDevice(t, tok)).catch(() => undefined);
    });
  }, [signedIn, state, run]);

  const turnOn = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const tok = await enablePush();
      if (!tok) return setState(Notification.permission === 'denied' ? 'denied' : 'off');
      await run((t) => notificationsApi.registerDevice(t, tok));
      setState('on');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }, [run]);

  const turnOff = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const tok = await disablePush();
      if (tok) await run((t) => notificationsApi.removeDevice(t, tok)).catch(() => undefined);
      setState('off');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }, [run]);

  return { state, busy, error, turnOn, turnOff };
}
