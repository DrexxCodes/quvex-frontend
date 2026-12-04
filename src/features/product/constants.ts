import type { ProductStatus } from './types';
import type { BadgeTone } from '@/components/ui/Badge';

/** Mirrors the backend limits (modules/products/types.ts). */
export const LIMITS = { images: 8, groups: 10, valuesPerGroup: 30, tags: 20, description: 20000, videoSeconds: 60, imageBytes: 5 * 1024 * 1024, videoBytes: 25 * 1024 * 1024 } as const;

export const UNTITLED = 'Untitled draft';
export const MEDIA_BUCKET = 'product-media';

export const SIZE_PRESETS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'] as const;
export const GROUP_SUGGESTIONS = ['Size', 'Color', 'Storage', 'Battery health', 'Condition', 'Material'] as const;

export const STATUS_LABEL: Record<ProductStatus, string> = {
  draft: 'Draft',
  pending_review: 'In review',
  active: 'Active',
  rejected: 'Rejected',
  paused: 'Paused',
  sold_out: 'Sold out',
  archived: 'Archived',
};

export const STATUS_TONE: Record<ProductStatus, BadgeTone> = {
  draft: 'neutral',
  pending_review: 'info',
  active: 'success',
  rejected: 'danger',
  paused: 'warning',
  sold_out: 'neutral',
  archived: 'neutral',
};

/** Tabs on the product list, in order. `key` is the status filter (or `low` for the low stock filter). */
export const LIST_TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'pending_review', label: 'In review' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'draft', label: 'Drafts' },
  { key: 'paused', label: 'Paused' },
  { key: 'sold_out', label: 'Sold out' },
  { key: 'low', label: 'Low stock' },
  { key: 'archived', label: 'Archived' },
] as const;
export type ListTab = (typeof LIST_TABS)[number]['key'];
