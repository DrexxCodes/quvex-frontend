import { MAX_CART_LINES, MAX_LINE_QUANTITY } from './types';
import type { CartLine } from './types';

/** Same choice, same line. Matches the server's key (product id plus the sorted value ids). */
export const lineKey = (productId: string, valueIds: readonly string[]): string => [productId, ...[...valueIds].sort()].join(':');

const clamp = (n: number) => Math.min(Math.max(Math.trunc(n) || 1, 1), MAX_LINE_QUANTITY);

/** Cleans a list of lines: sorted unique value ids, quantities 1..99, same choice merged, at most 50 lines. */
export function normalizeLines(lines: readonly CartLine[]): CartLine[] {
  const out = new Map<string, CartLine>();
  for (const l of lines) {
    const valueIds = [...new Set(l.valueIds)].sort();
    const key = lineKey(l.productId, valueIds);
    const prev = out.get(key);
    if (prev) prev.quantity = Math.min(prev.quantity + clamp(l.quantity), MAX_LINE_QUANTITY);
    else out.set(key, { productId: l.productId, quantity: clamp(l.quantity), valueIds });
  }
  return [...out.values()].slice(0, MAX_CART_LINES);
}

export const addLine = (lines: readonly CartLine[], line: CartLine): CartLine[] => normalizeLines([...lines, line]);

export function setLineQuantity(lines: readonly CartLine[], key: string, quantity: number): CartLine[] {
  if (quantity < 1) return removeLine(lines, key);
  return lines.map((l) => (lineKey(l.productId, l.valueIds) === key ? { ...l, quantity: clamp(quantity) } : l));
}

export const removeLine = (lines: readonly CartLine[], key: string): CartLine[] => lines.filter((l) => lineKey(l.productId, l.valueIds) !== key);

export const countItems = (lines: readonly CartLine[]): number => lines.reduce((n, l) => n + l.quantity, 0);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Reads what localStorage held. Anything that is not a clean list of lines is dropped, so a hand-edited cart cannot break the page. */
export function parseStoredLines(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const ok = data.flatMap((d): CartLine[] => {
      if (!d || typeof d !== 'object') return [];
      const { productId, quantity, valueIds } = d as Record<string, unknown>;
      if (typeof productId !== 'string' || !UUID.test(productId) || typeof quantity !== 'number') return [];
      const ids = Array.isArray(valueIds) ? valueIds.filter((v): v is string => typeof v === 'string' && UUID.test(v)) : [];
      return [{ productId, quantity, valueIds: ids }];
    });
    return normalizeLines(ok);
  } catch {
    return [];
  }
}
