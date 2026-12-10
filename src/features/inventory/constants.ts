import type { InventoryFilter, Movement } from './types';

export const MAX_BULK = 100;
export const MAX_QUANTITY = 1_000_000;

export const FILTERS: Array<{ key: InventoryFilter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'low', label: 'Low stock' },
  { key: 'out', label: 'Out of stock' },
  { key: 'untracked', label: 'Not tracked' },
];

export const MOVEMENT_LABEL: Record<Movement['kind'], string> = {
  initial: 'Starting stock',
  sale: 'Sold',
  restock: 'Restocked',
  adjustment: 'Adjusted',
  reservation_release: 'Released back',
};
