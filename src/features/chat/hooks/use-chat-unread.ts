'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useSupabase } from '@/features/auth';
import { useAuthedApi } from '@/features/orders/hooks/use-api';
import { chatApi } from '../api';

/** The number of chats with something new, for the header. Starts from the API and refreshes when a message arrives or the tab wakes. */
export function useChatUnread() {
  const supabase = useSupabase();
  const { run, signedIn, userId } = useAuthedApi();
  const [unread, setUnread] = useState(0);
  const instance = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(() => {
    run((t) => chatApi.unread(t)).then(setUnread).catch(() => undefined);
  }, [run]);

  useEffect(() => {
    if (!signedIn) return;
    const first = setTimeout(refresh, 0);
    const wake = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', wake);
    return () => {
      clearTimeout(first);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [signedIn, refresh]);

  useEffect(() => {
    if (!supabase || !userId) return;
    const soon = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(refresh, 800);
    };
    const channel = supabase
      .channel(`chat-unread:${userId}:${instance}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_members', filter: `user_id=eq.${userId}` }, soon)
      .subscribe();
    return () => {
      if (timer.current) clearTimeout(timer.current);
      void supabase.removeChannel(channel);
    };
  }, [supabase, userId, refresh, instance]);

  return { unread, signedIn, refresh };
}
