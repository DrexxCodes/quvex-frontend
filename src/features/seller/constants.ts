import type { SellerKind } from './types';

export const KIND_LABEL: Record<SellerKind, string> = { merchant: 'Merchant', lodge_agent: 'Lodge agent', student: 'Student seller' };

/** Storefront pages load 20 products at a time. */
export const STORE_PAGE_SIZE = 20;

export const STORE_SORTS = [
  { value: 'new', label: 'Newest' },
  { value: 'popular', label: 'Most popular' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
] as const;
export type StoreSort = (typeof STORE_SORTS)[number]['value'];

export const RANGE_PRESETS = [
  { key: '7d', label: '7 days', days: 7 },
  { key: '30d', label: '30 days', days: 30 },
  { key: '90d', label: '90 days', days: 90 },
] as const;

/** Store cover: shown when a seller has not uploaded one. Uploads are centre-cropped to this exact shape (4:1). */
export const DEFAULT_COVER = '/brand/default-cover.webp';
export const COVER_SIZE = { width: 1600, height: 400 } as const;
