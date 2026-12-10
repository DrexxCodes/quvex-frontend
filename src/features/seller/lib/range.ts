import { lagosDay } from '@/lib/format';

/** `YYYY-MM-DD` moved by n days. Pure UTC string maths, so the browser's time zone cannot shift a day. */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const inclusiveDays = (from: string, to: string): number => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000) + 1;

/** The last `days` Lagos days ending today. */
export function lastDays(days: number, today: string = lagosDay(new Date())): { from: string; to: string } {
  return { from: addDays(today, -(days - 1)), to: today };
}

/** Which preset (if any) a range matches, so its chip can show as selected. */
export function matchPreset(range: { from: string; to: string }, presets: ReadonlyArray<{ key: string; days: number }>, today: string = lagosDay(new Date())): string | null {
  if (range.to !== today) return null;
  return presets.find((p) => inclusiveDays(range.from, range.to) === p.days)?.key ?? null;
}

/** First day of the month containing `today`, up to today. */
export const thisMonth = (today: string = lagosDay(new Date())): { from: string; to: string } => ({ from: `${today.slice(0, 8)}01`, to: today });

/** A range kept inside what the API accepts: not in the future, start not after the end, at most a year. */
export function clampRange(range: { from: string; to: string }, today: string = lagosDay(new Date()), maxDays = 366): { from: string; to: string } {
  const to = range.to > today ? today : range.to;
  let from = range.from > to ? to : range.from;
  if (inclusiveDays(from, to) > maxDays) from = addDays(to, -(maxDays - 1));
  return { from, to };
}
