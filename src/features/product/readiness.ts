import { UNTITLED } from './constants';
import type { ProductPayload, PublishIssue } from './types';

/** What is missing before a product can go live. Same rules as the backend (modules/products/readiness.ts); the server has the final say. */
export function publishIssues(p: Pick<ProductPayload, 'title' | 'description' | 'categoryId' | 'priceKobo' | 'compareAtPriceKobo' | 'trackQuantity' | 'stockQuantity' | 'media'>): PublishIssue[] {
  const issues: PublishIssue[] = [];
  const title = p.title.trim();
  if (title.length < 3 || title === UNTITLED) issues.push({ field: 'title', message: 'Give the product a name (at least 3 characters)' });
  if ((p.description ?? '').trim().length < 10) issues.push({ field: 'description', message: 'Add a description (at least 10 characters)' });
  if (!p.categoryId) issues.push({ field: 'category', message: 'Pick a category' });
  if (p.priceKobo === null || p.priceKobo <= 0) issues.push({ field: 'price', message: 'Set a price above zero' });
  if (p.compareAtPriceKobo !== null && p.priceKobo !== null && p.compareAtPriceKobo <= p.priceKobo) {
    issues.push({ field: 'compareAt', message: 'The compare-at price must be higher than the price' });
  }
  if (!p.media.some((m) => m.kind === 'image')) issues.push({ field: 'media', message: 'Add at least one photo' });
  if (p.trackQuantity && p.stockQuantity === null) issues.push({ field: 'stock', message: 'Enter how many you have in stock' });
  return issues;
}
