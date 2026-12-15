'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useSession } from '@/features/auth/hooks/use-session';
import { TourOverlay, usableSteps } from './TourOverlay';
import { markTour } from './storage';
import type { TourId, TourOutcome, TourStep } from './types';

interface TourApi {
  /** The tour on screen, or null. */
  active: TourId | null;
  /** Starts a tour. Returns false (and shows nothing) when another tour is running or none of the steps have anything to point at. */
  start: (id: TourId, steps: TourStep[]) => boolean;
}

const Ctx = createContext<TourApi | null>(null);

/**
 * One tour at a time, drawn above the whole app. Finishing or skipping is remembered in this browser for the signed-in account
 * (see storage.ts); starting by hand (replay) works whether or not it was seen.
 */
export function TourProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const userId = session?.user.id ?? null;
  const [run, setRun] = useState<{ id: TourId; steps: TourStep[] } | null>(null);
  // `start` must stay the same function, or a page that is about to start a tour would keep a stale copy
  const running = useRef(false);

  const start = useCallback((id: TourId, steps: TourStep[]) => {
    if (running.current || typeof window === 'undefined') return false;
    const wide = window.matchMedia('(min-width: 768px)').matches;
    if (!usableSteps(steps, wide).length) return false;
    running.current = true;
    setRun({ id, steps });
    return true;
  }, []);

  const end = useCallback(
    (outcome: TourOutcome) => {
      if (run && userId) markTour(userId, run.id, outcome);
      running.current = false;
      setRun(null);
    },
    [run, userId],
  );

  const value = useMemo<TourApi>(() => ({ active: run?.id ?? null, start }), [run, start]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {run ? <TourOverlay key={run.id} steps={run.steps} onEnd={end} /> : null}
    </Ctx.Provider>
  );
}

export function useTour(): TourApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useTour must be used inside <TourProvider>');
  return c;
}
