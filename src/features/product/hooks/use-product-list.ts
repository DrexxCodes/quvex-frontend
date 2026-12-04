'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { productApi } from '../api';
import type { ListTab } from '../constants';
import type { ProductCounts, ProductListItem, StatusAction } from '../types';
import { errorText, useSellerApi } from './use-seller-api';

const EMPTY_COUNTS: ProductCounts = { all: 0, draft: 0, pending_review: 0, active: 0, rejected: 0, paused: 0, sold_out: 0, archived: 0, lowStock: 0 };

function query(tab: ListTab, q: string, cursor: string | null) {
  const p = new URLSearchParams({ limit: '20' });
  if (tab === 'low') p.set('lowStock', 'true');
  else if (tab !== 'all') p.set('status', tab);
  if (q.trim()) p.set('q', q.trim());
  if (cursor) p.set('cursor', cursor);
  return p.toString();
}

/** The seller's product table: one tab and search at a time, cursor paging, counts for the tabs, and row actions. */
export function useProductList(tab: ListTab, q: string) {
  const { run, signedIn } = useSellerApi();
  const [items, setItems] = useState<ProductListItem[]>([]);
  const [counts, setCounts] = useState<ProductCounts>(EMPTY_COUNTS);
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
        const page = await run((t) => productApi.list(t, query(tab, q, next)));
        if (gen !== generation.current) return;
        setItems((prev) => (next ? [...prev, ...page.items.filter((i) => !prev.some((p) => p.id === i.id))] : page.items));
        setCursor(page.nextCursor);
        setCounts(page.counts);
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
    [run, tab, q],
  );

  useEffect(() => {
    if (!signedIn) return;
    generation.current += 1;
    const t = setTimeout(() => void load(null), q ? 250 : 0); // debounce typing
    return () => clearTimeout(t);
  }, [signedIn, load, q]);

  const loadMore = useCallback(() => {
    if (cursor && !more && !loading) void load(cursor);
  }, [cursor, more, loading, load]);

  /** Applies a status action or delete, then refetches so rows, tabs and counts all agree with the server. */
  const act = useCallback(
    async (id: string, action: StatusAction | 'delete' | 'duplicate') => {
      if (action === 'delete') await run((t) => productApi.remove(t, id));
      else if (action === 'duplicate') await run((t) => productApi.duplicate(t, id));
      else await run((t) => productApi.status(t, id, action));
      generation.current += 1;
      await load(null);
    },
    [run, load],
  );

  return { items, counts, loading, more, error, hasMore: Boolean(cursor), loadMore, refresh: () => load(null), act };
}
