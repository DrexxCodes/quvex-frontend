'use client';

import { useCallback, useRef, useState } from 'react';
import { reviewsPublicApi } from '../api';
import { REVIEW_PAGE_SIZE } from '../constants';
import type { Review, ReviewPage, SellerRating } from '../types';

type Status = 'idle' | 'loading' | 'error';

/** The store's reviews: the server rendered first page, then the rest as the shopper scrolls. A failed page never loses what is on screen. */
export function useReviewPages(username: string, initial: ReviewPage | null) {
  const [items, setItems] = useState<Review[]>(initial?.items ?? []);
  const [cursor, setCursor] = useState<string | null>(initial?.nextCursor ?? null);
  const [summary, setSummary] = useState<SellerRating | null>(initial?.summary ?? null);
  const [loaded, setLoaded] = useState(initial !== null);
  const [status, setStatus] = useState<Status>('idle');
  const busy = useRef(false);

  const loadMore = useCallback(async () => {
    if (busy.current || (loaded && !cursor)) return;
    busy.current = true;
    setStatus('loading');
    try {
      const qs = new URLSearchParams({ limit: String(REVIEW_PAGE_SIZE) });
      if (cursor) qs.set('cursor', cursor);
      const page = await reviewsPublicApi.list(username, qs.toString());
      setItems((prev) => [...prev, ...page.items.filter((r) => !prev.some((p) => p.id === r.id))]);
      setCursor(page.nextCursor);
      setSummary(page.summary);
      setLoaded(true);
      setStatus('idle');
    } catch {
      setStatus('error');
    } finally {
      busy.current = false;
    }
  }, [username, cursor, loaded]);

  return { items, summary, loaded, hasMore: !loaded || cursor !== null, status, loadMore };
}
