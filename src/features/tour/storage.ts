import type { TourId, TourOutcome } from './types';

/**
 * What each person has done with each tour, kept in this browser and keyed by account, so two people sharing a phone each get their own tour.
 * `done` records finished or skipped (both mean "do not start by yourself again"). `queued` is a tour waiting for its moment: the store tour is
 * queued when a store is created, so it starts on the dashboard that follows.
 */
interface State {
  done: Partial<Record<TourId, { outcome: TourOutcome; at: number }>>;
  queued: TourId[];
}

const key = (userId: string) => `quvex.tour.v1.${userId}`;
const empty = (): State => ({ done: {}, queued: [] });

export function readTourState(userId: string): State {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key(userId)) ?? 'null');
    if (!raw || typeof raw !== 'object') return empty();
    const { done, queued } = raw as { done?: unknown; queued?: unknown };
    const clean: State = empty();
    if (done && typeof done === 'object') {
      for (const id of ['account', 'store'] as const) {
        const d = (done as Record<string, { outcome?: unknown; at?: unknown } | undefined>)[id];
        if (d && (d.outcome === 'done' || d.outcome === 'skipped') && typeof d.at === 'number') clean.done[id] = { outcome: d.outcome, at: d.at };
      }
    }
    if (Array.isArray(queued)) clean.queued = queued.filter((q): q is TourId => q === 'account' || q === 'store');
    return clean;
  } catch {
    return empty();
  }
}

function write(userId: string, state: State): void {
  try {
    localStorage.setItem(key(userId), JSON.stringify(state));
  } catch {
    // private mode or full storage: the tour may show again next visit, which is harmless
  }
}

/** Finished or skipped. Either way the tour stops starting by itself (replay still works). */
export function markTour(userId: string, id: TourId, outcome: TourOutcome, now = Date.now()): void {
  const s = readTourState(userId);
  s.done[id] = { outcome, at: now };
  s.queued = s.queued.filter((q) => q !== id);
  write(userId, s);
}

/** Ask for a tour to start on the person's next visit to its page (unless they already finished or skipped it). */
export function queueTour(userId: string, id: TourId): void {
  const s = readTourState(userId);
  if (s.done[id] || s.queued.includes(id)) return;
  s.queued.push(id);
  write(userId, s);
}

/** Has this person finished or skipped the tour? */
export const tourSeen = (userId: string, id: TourId): boolean => Boolean(readTourState(userId).done[id]);

/** Is the tour waiting for its moment (and not already seen)? */
export const tourQueued = (userId: string, id: TourId): boolean => {
  const s = readTourState(userId);
  return !s.done[id] && s.queued.includes(id);
};
