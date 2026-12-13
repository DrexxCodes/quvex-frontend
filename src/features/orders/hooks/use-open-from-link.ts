'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { sellerOrdersApi } from '../api';
import type { useAuthedApi } from './use-api';

/**
 * `/dashboard/orders?open=QV-XXXX` opens that order's sheet (used by the inventory history). The number is looked up through the
 * existing search, then the param is dropped so closing the sheet does not reopen it.
 */
export function useOpenFromLink(run: ReturnType<typeof useAuthedApi>['run'], signedIn: boolean, setOpen: (id: string) => void) {
  const router = useRouter();
  const number = useSearchParams().get('open');
  useEffect(() => {
    if (!number || !signedIn) return;
    let live = true;
    void run((t) => sellerOrdersApi.list(t, { q: number }))
      .then((page) => { const hit = page.items.find((o) => o.orderNumber === number); if (live && hit) setOpen(hit.id); })
      .catch(() => undefined)
      .finally(() => { if (live) router.replace('/dashboard/orders', { scroll: false }); });
    return () => { live = false; };
  }, [number, signedIn, run, router, setOpen]);
}

