'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Page } from '../types';
import { errorText } from './use-api';

/**
 * A keyset-paged list: first page, "load more", refresh. `key` changes (tab, search) restart from page one and ignore any answer that
 * belongs to an older key. `enabled` waits for the session.
 */
export function usePaged<T extends { id: string }, X = object>(load: (cursor: string | null) => Promise<Page<T> & X>, key: string, enabled: boolean) {
  const [items, setItems] = useState<T[]>([]);
  const [extra, setExtra] = useState<X | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  const fetchPage = useCallback(async (next: string | null) => {
    const gen = generation.current;
    if (next) setMore(true);
    else setLoading(true);
    try {
      const page = await loadRef.current(next);
      if (gen !== generation.current) return;
      setItems((prev) => (next ? [...prev, ...page.items.filter((i) => !prev.some((p) => p.id === i.id))] : page.items));
      setCursor(page.nextCursor);
      const rest = { ...page } as unknown as Record<string, unknown>;
      delete rest.items;
      delete rest.nextCursor;
      setExtra(rest as X);
      setError(null);
    } catch (e) {
      if (gen === generation.current) setError(errorText(e));
    } finally {
      if (gen === generation.current) {
        setLoading(false);
        setMore(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    generation.current += 1;
    const t = setTimeout(() => void fetchPage(null), 0);
    return () => clearTimeout(t);
  }, [enabled, key, fetchPage]);

  const loadMore = useCallback(() => {
    if (cursor && !more && !loading) void fetchPage(cursor);
  }, [cursor, more, loading, fetchPage]);

  const refresh = useCallback(() => {
    generation.current += 1;
    return fetchPage(null);
  }, [fetchPage]);

  return { items, extra, loading, more, error, hasMore: Boolean(cursor), loadMore, refresh };
}
