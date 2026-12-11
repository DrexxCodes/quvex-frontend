'use client';

import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Iam } from '../types';

interface ScopeState {
  userId: string;
  isSuper: boolean;
  scopes: ReadonlySet<string>;
  catalog: Iam['catalog'];
}

const Ctx = createContext<ScopeState | null>(null);

/** Hands the admin's access (from the IAM endpoint, read once by the layout) to every admin screen. */
export function ScopeProvider({ iam, children }: { iam: Iam; children: ReactNode }) {
  const value = useMemo<ScopeState>(() => ({ userId: iam.userId, isSuper: iam.isSuper, scopes: new Set(iam.scopes), catalog: iam.catalog }), [iam]);
  return <Ctx value={value}>{children}</Ctx>;
}

export function useScopes(): ScopeState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useScopes must be used inside the admin layout');
  return v;
}

/** Does this admin hold the scope? (Layout only: the backend checks every call.) */
export const useCan = (scope: string): boolean => useScopes().scopes.has(scope);

/** Renders children only when the admin holds the scope. */
export function Can({ scope, children, fallback = null }: { scope: string; children: ReactNode; fallback?: ReactNode }) {
  return useCan(scope) ? children : fallback;
}
