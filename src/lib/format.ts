/** Money is integer kobo everywhere. Format only at the edge. */
const nairaWhole = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 });
const nairaExact = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', currencyDisplay: 'narrowSymbol', minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Whole naira shows no decimals (₦5,000), anything with kobo shows both digits (₦48,200.50). */
export function formatNaira(kobo: number): string {
  return kobo % 100 === 0 ? nairaWhole.format(kobo / 100) : nairaExact.format(kobo / 100);
}

export const LAGOS_TZ = 'Africa/Lagos';

export function formatDate(input: string | Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Intl.DateTimeFormat('en-NG', { timeZone: LAGOS_TZ, ...opts }).format(new Date(input));
}

/** YYYY-MM-DD for a moment in Africa/Lagos (used for sale days on the sales calendar). */
export function lagosDay(input: string | Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: LAGOS_TZ }).format(new Date(input));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/** 1 product, 2 products. Counts over 999 get thousands separators (1,204). */
export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString('en-NG')} ${n === 1 ? one : many}`;
}

/**
 * Naira text from a form field to integer kobo, with no floating point: "5,000.5" is 500050.
 * Empty text is null. Anything that is not a plain amount (letters, 3 decimals, negatives) is also null: check `isMoney` first to tell them apart.
 */
export function nairaToKobo(text: string): number | null {
  const t = text.replace(/[,\s]/g, '');
  const m = /^(\d{1,10})(?:\.(\d{0,2}))?$/.exec(t);
  if (!m) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
}

/** True for empty text or a plain naira amount with at most 2 decimals. */
export const isMoney = (text: string): boolean => text.trim() === '' || nairaToKobo(text) !== null;

/** Integer kobo back into an editable field: 500000 is "5000", 500050 is "5000.50". */
export function koboToNairaText(kobo: number | null): string {
  if (kobo === null) return '';
  const whole = Math.floor(kobo / 100);
  const frac = kobo % 100;
  return frac === 0 ? String(whole) : `${whole}.${String(frac).padStart(2, '0')}`;
}
