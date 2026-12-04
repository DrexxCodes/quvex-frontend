'use client';

import { useCallback, useEffect, useRef } from 'react';
import { ApiError } from '@/lib/api';
import { useSession } from '@/features/auth';

export const errorText = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : 'Something went wrong. Try again.');

/** Runs seller API calls with the live access token, so long-open screens never send a stale one. */
export function useSellerApi() {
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
  return { run, ready, signedIn: Boolean(token), userId: session?.user.id ?? null };
}
