'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { adminApi } from '../api';
import type { QueueItem } from '../types';
import { errorText, useAdminApi } from './use-admin-api';

function query(q: string, cursor: string | null) {
  const p = new URLSearchParams({ limit: '20' });
  if (q.trim()) p.set('q', q.trim());
  if (cursor) p.set('cursor', cursor);
  return p.toString();
}

/** Products waiting for review, oldest first, with search and cursor paging. `decide` refetches so the total always matches. */
export function useApprovals(q: string) {
  const { run, signedIn } = useAdminApi();
  const [items, setItems] = useState<QueueItem[]>([]);
  const [total, setTotal] = useState(0);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);

  const load = useCallback(
    async (next: string | null) => {
      const gen = generation.current;
      if (next) setMore(true);
      else setLoading(true);
      try {
        const page = await run((t) => adminApi.queue(t, query(q, next)));
        if (gen !== generation.current) return;
        setItems((prev) => (next ? [...prev, ...page.items.filter((i) => !prev.some((p) => p.id === i.id))] : page.items));
        setCursor(page.nextCursor);
        setTotal(page.total);
        setError(null);
      } catch (e) {
        if (gen === generation.current) setError(errorText(e));
      } finally {
        if (gen === generation.current) {
          setLoading(false);
          setMore(false);
        }
      }
    },
    [run, q],
  );

  useEffect(() => {
    if (!signedIn) return;
    generation.current += 1;
    const t = setTimeout(() => void load(null), q ? 250 : 0);
    return () => clearTimeout(t);
  }, [signedIn, load, q]);

  const loadMore = useCallback(() => {
    if (cursor && !more && !loading) void load(cursor);
  }, [cursor, more, loading, load]);

  const decide = useCallback(
    async (id: string, decision: { kind: 'approve' } | { kind: 'reject'; reason: string }) => {
      if (decision.kind === 'approve') await run((t) => adminApi.approve(t, id));
      else await run((t) => adminApi.reject(t, id, decision.reason));
      generation.current += 1;
      await load(null);
    },
    [run, load],
  );

  return { items, total, loading, more, error, hasMore: Boolean(cursor), loadMore, decide, refresh: () => load(null) };
}
