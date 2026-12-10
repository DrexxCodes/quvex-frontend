/**
 * Change against the previous period as a whole percent. Null when there is nothing to compare with (a previous period of zero),
 * so the screen shows "New" instead of an infinite or misleading percentage.
 */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/** Share of `part` in `whole` as 0 to 100, safe for a whole of zero. */
export const percentOf = (part: number, whole: number): number => (whole <= 0 ? 0 : Math.max(0, Math.min(100, Math.round((part / whole) * 100))));
