'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { catalogApi } from '../api';
import type { ProductCardData, ProductPage } from '../types';

/** Loads one page for a query string. Defaults to the site wide catalogue; a storefront passes its own. */
export type PageFetcher = (query: string) => Promise<ProductPage>;

export type PagesStatus = 'idle' | 'loading' | 'error';

/**
 * Cursor pagination for the product grid. The first page usually arrives from the server (`initial`), every
 * later page is fetched from the browser. `baseQuery` is the API query without a cursor. Remount (change the
 * React key) when it changes, so state never leaks between searches.
 */
export function useProductPages(baseQuery: string, initial: ProductPage | null, fetcher: PageFetcher = catalogApi.products) {
  const [items, setItems] = useState<ProductCardData[]>(initial?.items ?? []);
  const [cursor, setCursor] = useState<string | null>(initial?.nextCursor ?? null);
  const [loaded, setLoaded] = useState(Boolean(initial));
  const [status, setStatus] = useState<PagesStatus>(initial ? 'idle' : 'loading');
  const busy = useRef(false);

  const apply = useCallback((page: ProductPage) => {
    setItems((prev) => {
      const seen = new Set(prev.map((p) => p.id));
      return [...prev, ...page.items.filter((p) => !seen.has(p.id))];
    });
    setCursor(page.nextCursor);
    setLoaded(true);
    setStatus('idle');
  }, []);

  // No server page (the API was down at render time): fetch the first one here.
  useEffect(() => {
    if (initial) return;
    let active = true;
    fetcher(baseQuery)
      .then((page) => active && apply(page))
      .catch(() => active && setStatus('error'));
    return () => {
      active = false;
    };
  }, [initial, baseQuery, apply, fetcher]);

  const fetchPage = useCallback(
    (after: string | null) => {
      if (busy.current) return;
      busy.current = true;
      setStatus('loading');
      fetcher(after ? `${baseQuery}&cursor=${encodeURIComponent(after)}` : baseQuery)
        .then(apply)
        .catch(() => setStatus('error'))
        .finally(() => {
          busy.current = false;
        });
    },
    [apply, baseQuery, fetcher],
  );

  const hasMore = !loaded || cursor !== null;
  const loadMore = useCallback(() => {
    // After an error the scroll observer must not hammer a dead API: retry is an explicit click.
    if (status === 'idle' && loaded && cursor) fetchPage(cursor);
  }, [cursor, fetchPage, loaded, status]);
  const retry = useCallback(() => fetchPage(loaded ? cursor : null), [cursor, fetchPage, loaded]);

  return { items, status, hasMore, loaded, loadMore, retry };
}
