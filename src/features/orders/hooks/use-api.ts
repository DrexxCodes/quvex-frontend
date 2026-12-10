'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useSession } from '@/features/auth/hooks/use-session';
import { ApiError } from '@/lib/api';

export const errorText = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : 'Something went wrong. Try again.');

/** Runs API calls with the live access token, so a long-open screen never sends a stale one. */
export function useAuthedApi() {
  const { session, ready } = useSession();
  const token = session?.access_token ?? null;
  const ref = useRef(token);
  useEffect(() => {
    ref.current = token;
  });
  const run = useCallback(<T,>(fn: (token: string) => Promise<T>): Promise<T> => {
    const t = ref.current;
    return t ? fn(t) : Promise.reject(new Error('Your session expired. Sign in again.'));
  }, []);
  return { run, ready, token, signedIn: Boolean(token), userId: session?.user.id ?? null };
}
