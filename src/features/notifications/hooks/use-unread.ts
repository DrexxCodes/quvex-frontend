'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useSupabase } from '@/features/auth';
import { useAuthedApi } from '@/features/orders/hooks/use-api';
import { notificationsApi } from '../api';

/**
 * The unread count for the bell. Starts from the API, then stays live: a new row for this person (Supabase realtime, filtered by RLS and by user)
 * refetches the number and calls `onNew`, which the inbox uses to reload its list. Without realtime it refreshes when the tab regains focus.
 */
export function useUnread(onNew?: () => void) {
  const supabase = useSupabase();
  const { run, signedIn, userId } = useAuthedApi();
  const [unread, setUnread] = useState(0);
  // the bell and the inbox page both use this hook; Supabase hands back the same channel for the same name, and a subscribed channel refuses new listeners
  const instance = useId();
  const onNewRef = useRef(onNew);
  useEffect(() => {
    onNewRef.current = onNew;
  });

  const refresh = useCallback(() => {
    run((t) => notificationsApi.unread(t)).then(setUnread).catch(() => undefined);
  }, [run]);

  useEffect(() => {
    if (!signedIn) return;
    const t = setTimeout(refresh, 0);
    const onFocus = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      clearTimeout(t);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [signedIn, refresh]);

  useEffect(() => {
    if (!supabase || !userId) return;
    const channel = supabase
      .channel(`notifications:${userId}:${instance}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, () => {
        refresh();
        onNewRef.current?.();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, userId, refresh, instance]);

  return { unread, setUnread, refresh, signedIn };
}
