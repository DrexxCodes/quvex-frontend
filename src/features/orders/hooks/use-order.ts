'use client';

import { useCallback, useEffect, useState } from 'react';
import { ordersApi } from '../api';
import type { Access, OrderDetail } from '../types';
import { errorText } from './use-api';

/** One order for its buyer (account or link). `reload` after any action so the screen shows what the server says. */
export function useBuyerOrder(id: string, access: Access, enabled: boolean) {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState<{ message: string; status: number | null } | null>(null);
  const token = access.token ?? null;
  const orderToken = access.orderToken ?? null;

  const load = useCallback(async () => {
    try {
      setOrder(await ordersApi.get({ token, orderToken }, id));
      setError(null);
    } catch (e) {
      setError({ message: errorText(e), status: (e as { status?: number }).status ?? null });
    }
  }, [id, token, orderToken]);

  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [enabled, load]);

  return { order, error, reload: load, setOrder };
}
