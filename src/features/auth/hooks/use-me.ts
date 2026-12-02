'use client';

import { useEffect, useState } from 'react';
import { authApi } from '../api';
import type { Me } from '../types';
import { useSession } from './use-session';

/** Current user's profile and business from the backend. `null` while loading or signed out. */
export function useMe() {
  const { session, ready } = useSession();
  const token = session?.access_token ?? null;
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    authApi
      .me(token)
      .then((m) => active && (setMe(m), setError(null)))
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [token]);

  return { me: token ? me : null, error, ready, token };
}
