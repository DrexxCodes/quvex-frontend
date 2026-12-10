'use client';

import { useEffect, useState } from 'react';
import { ApiError } from '@/lib/api';
import { cartApi } from '../api';
import type { CartLine, Quote } from '../types';

/**
 * The server's price for these lines. Refetches shortly after any change (so a stepper tap feels instant, then settles),
 * ignores answers that arrive late, and keeps the last good quote on screen while a new one loads.
 */
export function useQuote(lines: readonly CartLine[], enabled = true) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const body = JSON.stringify(lines);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const items = JSON.parse(body) as CartLine[];
    if (!enabled) return;
    if (!items.length) return;
    const ctl = new AbortController();
    const t = setTimeout(() => {
      setLoading(true);
      cartApi
        .quote(items, ctl.signal)
        .then((q) => {
          setQuote(q);
          setError(null);
        })
        .catch((e: unknown) => {
          if (ctl.signal.aborted) return;
          setError(e instanceof ApiError || e instanceof Error ? e.message : 'Could not price your cart.');
        })
        .finally(() => {
          if (!ctl.signal.aborted) setLoading(false);
        });
    }, 200);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [body, enabled, attempt]);

  const empty = lines.length === 0;
  return { quote: empty ? null : quote, loading: !empty && loading, error: empty ? null : error, retry: () => setAttempt((n) => n + 1) };
}
