'use client';

import { useEffect } from 'react';
import { useSession } from '@/features/auth/hooks/use-session';
import { isFreshAccount } from './fresh';
import { tourQueued, tourSeen } from './storage';
import { useTour } from './TourProvider';
import type { TourId, TourStep } from './types';

interface Props {
  id: TourId;
  steps: TourStep[];
  /**
   * When it may start by itself:
   * - `fresh`: a recent signup who has not finished or skipped it (the account tour);
   * - `queued`: it was queued, for example when the store was created (the store tour).
   */
  auto: 'fresh' | 'queued' | 'never';
}

/**
 * Starts a tour on this page, once. `?tour=<id>` in the address starts it whatever the history says (that is how the replay button reaches a tour
 * on another page); the parameter is removed straight away so a refresh does not replay it.
 */
export function AutoTour({ id, steps, auto }: Props) {
  const { session, ready } = useSession();
  const { start } = useTour();
  const userId = session?.user.id ?? null;
  const createdAt = session?.user.created_at;

  useEffect(() => {
    if (!ready || !userId) return;
    const url = new URL(window.location.href);
    const forced = url.searchParams.get('tour') === id;
    if (forced) {
      url.searchParams.delete('tour');
      window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    }
    const allowed = forced || (auto === 'fresh' && !tourSeen(userId, id) && isFreshAccount(createdAt)) || (auto === 'queued' && tourQueued(userId, id));
    if (!allowed) return;

    // let the page settle (and the launch animation finish) before the spotlight appears; try again briefly if the page is still loading
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const attempt = () => {
      if (start(id, steps) || ++tries >= 8) return;
      timer = setTimeout(attempt, 500);
    };
    timer = setTimeout(attempt, 900);
    return () => clearTimeout(timer);
    // steps are built from the same props every render; start only when the person or page changes
  }, [ready, userId, createdAt, id, auto]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
