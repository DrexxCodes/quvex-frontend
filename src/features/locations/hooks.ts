'use client';

import { useEffect, useState } from 'react';
import { errorText } from '@/features/orders/hooks/use-api';
import { locationsApi } from './api';
import type { LocationNode } from './types';

let cache: { at: number; data: LocationNode[] } | null = null;
let inflight: Promise<LocationNode[]> | null = null;
const TTL = 5 * 60_000;

/** The picker list is tiny and rarely changes: loaded once per visit and shared by every picker on the page. */
function fetchLocations(): Promise<LocationNode[]> {
  if (cache && Date.now() - cache.at < TTL) return Promise.resolve(cache.data);
  inflight ??= locationsApi.list().then((d) => { cache = { at: Date.now(), data: d }; return d; }).finally(() => { inflight = null; });
  return inflight;
}

export function useLocations() {
  const [state, setState] = useState<{ all: LocationNode[]; loading: boolean; error: string | null }>({ all: cache?.data ?? [], loading: !cache, error: null });
  useEffect(() => {
    let live = true;
    fetchLocations().then((all) => live && setState({ all, loading: false, error: null })).catch((e) => live && setState({ all: [], loading: false, error: errorText(e) }));
    return () => { live = false; };
  }, []);
  return state;
}
