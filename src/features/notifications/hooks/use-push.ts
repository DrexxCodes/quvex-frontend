'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { notificationsApi } from '../api';
import { forgetRegistration, markRegistered, shouldRegister } from '../lib/registration';
import { askPermission, currentPushToken, disablePush, pushSupported } from '../push';
import type { PushState } from '../push';

/** Browser push for this device. Turning it on registers the token with the backend; turning it off removes it there too. */
export function usePush() {
  const { run, signedIn, userId } = useAuthedApi();
  // set when the person just pressed "Turn on", so a failure in the background step is shown to them
  const justTurnedOn = useRef(false);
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

  // Creates this device's token and registers it (and keeps it fresh on later starts). This is the slow part, so it never blocks the switch:
  // the server also trims the person to 5 devices afterwards, in the background.
  useEffect(() => {
    if (!signedIn || !userId || state !== 'on') return;
    const userInitiated = justTurnedOn.current;
    justTurnedOn.current = false;
    let cancelled = false;
    (async () => {
      try {
        const tok = await currentPushToken();
        if (!tok) throw new Error('Could not get a notification token for this device');
        if (!userInitiated && !shouldRegister(userId, tok)) return;
        await run((t) => notificationsApi.registerDevice(t, tok));
        markRegistered(userId, tok);
      } catch (e) {
        if (userInitiated && !cancelled) {
          setError(errorText(e));
          setState('off');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [signedIn, userId, state, run]);

  /** Only the browser's permission prompt is waited for. The switch flips at once; the token and registration follow in the background. */
  const turnOn = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const permission = await askPermission();
      if (permission !== 'granted') return setState(permission === 'denied' ? 'denied' : 'off');
      justTurnedOn.current = true;
      setState('on');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }, []);

  const turnOff = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const tok = await disablePush();
      if (tok) await run((t) => notificationsApi.removeDevice(t, tok)).catch(() => undefined);
      forgetRegistration();
      setState('off');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }, [run]);

  return { state, busy, error, turnOn, turnOff };
}
