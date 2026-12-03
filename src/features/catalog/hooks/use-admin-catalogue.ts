'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/lib/api';
import { useSession } from '@/features/auth';
import { adminCatalogApi } from '../api';
import type { Category, SubCategory } from '../types';

export const errorText = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : 'Something went wrong. Try again.');

/** Admin catalogue state: the full list (inactive included) plus local helpers so writes update the screen without a refetch. */
export function useAdminCatalogue() {
  const { session, ready } = useSession();
  const token = session?.access_token ?? null;
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const tokenRef = useRef(token);
  useEffect(() => {
    tokenRef.current = token;
  });

  const refresh = useCallback(async () => {
    if (!tokenRef.current) return;
    try {
      setCategories(await adminCatalogApi.list(tokenRef.current));
      setError(null);
    } catch (e) {
      setError(errorText(e));
    }
  }, []);

  useEffect(() => {
    if (token) void refresh();
  }, [token, refresh]);

  /** Runs an admin API call with the current token. Throws a readable error when signed out. */
  const run = useCallback(<T,>(fn: (token: string) => Promise<T>): Promise<T> => {
    const t = tokenRef.current;
    if (!t) return Promise.reject(new Error('Your session expired. Sign in again.'));
    return fn(t);
  }, []);

  const upsert = useCallback((c: Category) => setCategories((list) => (list ? (list.some((x) => x.id === c.id) ? list.map((x) => (x.id === c.id ? c : x)) : [...list, c]) : [c])), []);
  const remove = useCallback((id: string) => setCategories((list) => list?.filter((c) => c.id !== id) ?? null), []);
  const patch = useCallback((id: string, p: Partial<Category>) => setCategories((list) => list?.map((c) => (c.id === id ? { ...c, ...p } : c)) ?? null), []);
  const patchSub = useCallback(
    (sub: SubCategory) =>
      setCategories((list) =>
        list?.map((c) => {
          if (c.id !== sub.categoryId) return c;
          const exists = c.subCategories.some((s) => s.id === sub.id);
          return { ...c, subCategories: exists ? c.subCategories.map((s) => (s.id === sub.id ? sub : s)) : [...c.subCategories, sub] };
        }) ?? null,
      ),
    [],
  );
  const removeSub = useCallback((categoryId: string, id: string) => setCategories((list) => list?.map((c) => (c.id === categoryId ? { ...c, subCategories: c.subCategories.filter((s) => s.id !== id) } : c)) ?? null), []);

  return { categories, setCategories, error, ready, signedIn: Boolean(token), refresh, run, upsert, remove, patch, patchSub, removeSub };
}
