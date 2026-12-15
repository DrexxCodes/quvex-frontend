'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useSession } from '@/features/auth/hooks/use-session';
import { cartApi } from './api';
import { addLine, countItems, normalizeLines, parseStoredLines, removeLine, setLineQuantity } from './lines';
import type { CartLine } from './types';

const STORAGE_KEY = 'quvex.cart.v1';
const SELLER_KEY = 'quvex.cart.seller.v1';

interface CartApi {
  lines: CartLine[];
  count: number;
  /** False until the saved cart was read, so the badge does not flash 0. */
  ready: boolean;
  sheetOpen: boolean;
  openSheet: () => void;
  closeSheet: () => void;
  /** The store the basket belongs to (its username), or null when the basket is empty or came from another device. */
  sellerKey: string | null;
  /** A basket holds one store's items. Returns 'other_store' (and adds nothing) when it already holds another store's. */
  add: (line: CartLine, opts: { sellerKey: string; open?: boolean }) => 'added' | 'other_store';
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  /** Replace everything: start a new basket for one store, or keep only one store's items. */
  replaceAll: (lines: CartLine[], sellerKey?: string | null, opts?: { open?: boolean }) => void;
}

const Ctx = createContext<CartApi | null>(null);

const read = (): CartLine[] => {
  try {
    return parseStoredLines(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
};
const readSeller = (): string | null => {
  try {
    return localStorage.getItem(SELLER_KEY);
  } catch {
    return null;
  }
};
const writeSeller = (key: string | null) => {
  try {
    if (key) localStorage.setItem(SELLER_KEY, key);
    else localStorage.removeItem(SELLER_KEY);
  } catch {
    // private mode: the basket still works for this visit
  }
};
const write = (lines: CartLine[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // private mode or full storage: the cart still works for this visit
  }
};

/**
 * One cart for the whole app. Guests: the browser is the cart. Signed in: the browser copy is mirrored to the account (saved a moment after each change),
 * and the first time a session appears the guest lines are merged into the saved cart so nothing is lost at login.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const { session, ready: sessionReady } = useSession();
  const token = session?.access_token ?? null;
  const userId = session?.user.id ?? null;
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sellerKey, setSellerKeyState] = useState<string | null>(null);
  const syncedFor = useRef<string | null>(null);
  /** Bumped on every local change (add, remove, clear). A login merge that was started before a change must not overwrite it. */
  const version = useRef(0);
  const tokenRef = useRef(token);
  useEffect(() => {
    tokenRef.current = token;
  });

  // First paint: whatever this browser kept.
  useEffect(() => {
    const t = setTimeout(() => {
      setLines(read());
      setSellerKeyState(readSeller());
      setReady(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // Other tabs.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(parseStoredLines(e.newValue));
      if (e.key === SELLER_KEY) setSellerKeyState(e.newValue);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Login: merge the guest lines into the saved cart once per account.
  useEffect(() => {
    if (!ready || !sessionReady) return;
    if (!userId || !token) {
      syncedFor.current = null;
      return;
    }
    if (syncedFor.current === userId) return;
    syncedFor.current = userId;
    const startedAt = version.current;
    cartApi
      .merge(token, read())
      .then((merged) => {
        // The buyer paid (cart cleared) or edited the cart while this was in flight: what they just did wins, or a paid item would reappear.
        if (version.current !== startedAt) return;
        const clean = normalizeLines(merged);
        write(clean);
        setLines(clean);
      })
      .catch(() => {
        syncedFor.current = null; // try again on the next change
      });
  }, [ready, sessionReady, userId, token]);

  // Signed in: save each change shortly after it happens.
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const persist = useCallback((next: CartLine[]) => {
    write(next);
    const t = tokenRef.current;
    if (!t) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => void cartApi.replace(t, next).catch(() => undefined), 600);
  }, []);
  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const setSeller = useCallback((key: string | null) => {
    writeSeller(key);
    setSellerKeyState(key);
  }, []);
  // an empty basket belongs to nobody
  const basketOf = lines.length ? sellerKey : null;

  const update = useCallback(
    (fn: (prev: CartLine[]) => CartLine[]) => {
      version.current += 1;
      setLines((prev) => {
        const next = fn(prev);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const value = useMemo<CartApi>(
    () => ({
      lines,
      count: countItems(lines),
      ready,
      sheetOpen,
      openSheet: () => setSheetOpen(true),
      closeSheet: () => setSheetOpen(false),
      sellerKey: basketOf,
      add: (line, opts) => {
        if (lines.length > 0 && basketOf !== opts.sellerKey) return 'other_store';
        update((prev) => addLine(prev, line));
        setSeller(opts.sellerKey);
        if (opts.open) setSheetOpen(true);
        return 'added';
      },
      setQuantity: (key, q) => update((prev) => setLineQuantity(prev, key, q)),
      remove: (key) => update((prev) => removeLine(prev, key)),
      clear: () => {
        update(() => []);
        setSeller(null);
      },
      replaceAll: (next, key = null, opts) => {
        update(() => normalizeLines(next));
        setSeller(next.length ? key : null);
        if (opts?.open) setSheetOpen(true);
      },
    }),
    [lines, ready, sheetOpen, basketOf, update, setSeller],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart must be used inside <CartProvider>');
  return c;
}
