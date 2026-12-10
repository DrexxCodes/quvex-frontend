import { MAX_QUANTITY } from '../constants';
import type { InventoryItem, StockLine, StockUpdate } from '../types';

export const lineKey = (productId: string, variationValueId: string | null): string => `${productId}:${variationValueId ?? ''}`;

/** The editable numbers of a product: its own stock, plus each option that has a count. Products that are not tracked have none. */
export function linesOf(item: InventoryItem): StockLine[] {
  if (!item.trackQuantity) return [];
  const base = { productId: item.id, title: item.title, threshold: item.lowStockThreshold };
  const lines: StockLine[] = [];
  if (item.stockQuantity !== null) lines.push({ ...base, key: lineKey(item.id, null), variationValueId: null, label: null, current: item.stockQuantity, held: item.held });
  for (const v of item.variants) {
    if (v.quantity !== null) lines.push({ ...base, key: lineKey(item.id, v.id), variationValueId: v.id, label: `${v.group}: ${v.label}`, current: v.quantity, held: v.held });
  }
  return lines;
}

/** Whole number in range from what the seller typed, or null when it is empty or not a valid count. */
export function parseQuantity(text: string): number | null {
  const t = text.trim();
  if (!/^\d{1,7}$/.test(t)) return null;
  const n = Number(t);
  return n <= MAX_QUANTITY ? n : null;
}

export interface DraftResult {
  /** Only the lines whose number really changed. */
  updates: StockUpdate[];
  /** Keys whose text is filled in but not a valid count. */
  invalid: string[];
}

/** Turns the typed drafts into the request body. Untouched and unchanged lines are left out, so a save never rewrites stock needlessly. */
export function buildUpdates(lines: StockLine[], drafts: Record<string, string>, note?: string): DraftResult {
  const updates: StockUpdate[] = [];
  const invalid: string[] = [];
  for (const l of lines) {
    const text = drafts[l.key];
    if (text === undefined || text.trim() === '') continue;
    const qty = parseQuantity(text);
    if (qty === null) {
      invalid.push(l.key);
      continue;
    }
    if (qty === l.current) continue;
    updates.push({ productId: l.productId, variationValueId: l.variationValueId, quantity: qty, ...(note?.trim() ? { note: note.trim() } : {}) });
  }
  return { updates, invalid };
}

/** A line is low when stock is at or below its threshold (matches the database rule). */
export const isLow = (l: Pick<StockLine, 'current' | 'threshold'>): boolean => l.threshold !== null && l.current <= l.threshold;
