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
