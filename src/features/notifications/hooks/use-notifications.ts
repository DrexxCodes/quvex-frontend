'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { notificationsApi } from '../api';
import { readFirstPage, writeFirstPage } from '../lib/cache';
import type { Notification, NotificationPage } from '../types';

/**
 * The notification list: the 20 newest, the next 20 when scrolled to the end.
 * The first page of the "All" list comes from this device's copy at once (lib/cache.ts) and is replaced by the server's answer a moment later,
 * so the screen is never empty while it loads. Deleting and reading update the screen and the copy straight away.
 */
export function useNotifications(unreadOnly: boolean) {
  const { run, signedIn, userId } = useAuthedApi();
  const [items, setItems] = useState<Notification[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);
  const unreadRef = useRef(0);

  const apply = useCallback(
    (page: NotificationPage) => {
      setItems(page.items);
      setCursor(page.nextCursor);
      unreadRef.current = page.unread;
      if (!unreadOnly && userId) writeFirstPage(userId, page);
    },
    [unreadOnly, userId],
  );

  const refresh = useCallback(async () => {
    const gen = ++generation.current;
    try {
      const page = await run((t) => notificationsApi.list(t, null, unreadOnly));
      if (gen !== generation.current) return;
      apply(page);
      setError(null);
    } catch (e) {
      if (gen === generation.current) setError(errorText(e));
    } finally {
      if (gen === generation.current) setLoading(false);
    }
  }, [run, unreadOnly, apply]);

  // first load: show the saved copy (if any), then ask the server
  useEffect(() => {
    if (!signedIn) return;
    const t = setTimeout(() => {
      const saved = !unreadOnly && userId ? readFirstPage(userId) : null;
      if (saved) {
        setItems(saved.items);
        setCursor(saved.nextCursor);
        setLoading(false);
      } else {
        setItems([]);
        setCursor(null);
        setLoading(true);
      }
      void refresh();
    }, 0);
    return () => clearTimeout(t);
  }, [signedIn, userId, unreadOnly, refresh]);

  const loadMore = useCallback(async () => {
    if (!cursor || more || loading) return;
    const gen = generation.current;
    setMore(true);
    try {
      const page = await run((t) => notificationsApi.list(t, cursor, unreadOnly));
      if (gen !== generation.current) return;
      setItems((prev) => [...prev, ...page.items.filter((i) => !prev.some((p) => p.id === i.id))]);
      setCursor(page.nextCursor);
    } catch (e) {
      if (gen === generation.current) setError(errorText(e));
    } finally {
      setMore(false);
    }
  }, [cursor, more, loading, run, unreadOnly]);

  /** Keep the saved copy in step with what the screen shows. */
  const remember = useCallback(
    (next: Notification[]) => {
      if (!unreadOnly && userId) writeFirstPage(userId, { items: next, nextCursor: cursor, unread: unreadRef.current });
    },
    [unreadOnly, userId, cursor],
  );

  const markRead = useCallback(
    (ids: string[] | 'all') => {
      setItems((prev) => {
        const next = prev.map((n) => (ids === 'all' || ids.includes(n.id) ? { ...n, read: true } : n));
        remember(next);
        return next;
      });
    },
    [remember],
  );

  /** Delete one. Gone from the screen at once; if the server refuses, the list is reloaded. */
  const remove = useCallback(
    async (id: string) => {
      setItems((prev) => {
        const next = prev.filter((n) => n.id !== id);
        remember(next);
        return next;
      });
      try {
        await run((t) => notificationsApi.remove(t, id));
      } catch (e) {
        setError(errorText(e));
        void refresh();
      }
    },
    [remember, run, refresh],
  );

  /** Delete everything already read, then reload so the list fills up to 20 again. */
  const removeRead = useCallback(async () => {
    setError(null);
    try {
      await run((t) => notificationsApi.removeRead(t));
    } catch (e) {
      setError(errorText(e));
    }
    await refresh();
  }, [run, refresh]);

  return { items, loading, more, error, hasMore: Boolean(cursor), loadMore, refresh, markRead, remove, removeRead, setError };
}
