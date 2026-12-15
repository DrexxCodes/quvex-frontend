/** An account made in the last 14 days counts as a fresh signup. Older accounts can still replay the tour by hand. */
export const FRESH_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

export const isFreshAccount = (createdAt: string | undefined, now = Date.now()): boolean => {
  const t = createdAt ? Date.parse(createdAt) : NaN;
  return Number.isFinite(t) && now - t < FRESH_DAYS * DAY_MS;
};
