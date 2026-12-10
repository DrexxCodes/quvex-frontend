/** Pure calendar maths on `YYYY-MM-DD` / `YYYY-MM` strings. UTC arithmetic only, so a device time zone can never shift a sale day. */

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const DAY_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

const pad = (n: number) => String(n).padStart(2, '0');
const parts = (month: string): [number, number] => [Number(month.slice(0, 4)), Number(month.slice(5, 7))];

export function daysInMonth(month: string): number {
  const [y, m] = parts(month);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function isRealDay(day: string): boolean {
  if (!DAY_RE.test(day)) return false;
  return Number(day.slice(8, 10)) <= daysInMonth(day.slice(0, 7));
}

export const monthOf = (day: string): string => day.slice(0, 7);
export const makeDay = (month: string, d: number): string => `${month}-${pad(d)}`;

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = parts(month);
  const index = y * 12 + (m - 1) + delta;
  return `${String(Math.floor(index / 12)).padStart(4, '0')}-${pad((index % 12) + 1)}`;
}

export const monthLabel = (month: string): string => `${MONTHS[parts(month)[1] - 1]} ${parts(month)[0]}`;
export const monthName = (month: string): string => MONTHS[parts(month)[1] - 1]!;

/** 0 = Monday … 6 = Sunday for the first of the month. */
export function firstWeekday(month: string): number {
  const [y, m] = parts(month);
  return (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
}

/** The weeks of a month, Monday first. `null` pads the days of the neighbouring months. */
export function monthGrid(month: string): Array<Array<string | null>> {
  const cells: Array<string | null> = [...Array<null>(firstWeekday(month)).fill(null)];
  for (let d = 1; d <= daysInMonth(month); d++) cells.push(makeDay(month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: Array<Array<string | null>> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** "Mon 2 Mar 2026" for a sale day, without touching a time zone. */
export function dayLabel(day: string, long = false): string {
  const [y, m, d] = [Number(day.slice(0, 4)), Number(day.slice(5, 7)), Number(day.slice(8, 10))];
  const wd = WEEKDAYS[(new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7]!;
  return `${wd} ${d} ${long ? MONTHS[m - 1] : MONTHS[m - 1]!.slice(0, 3)} ${y}`;
}

export const clampDay = (day: string, min?: string, max?: string): string => (min && day < min ? min : max && day > max ? max : day);
