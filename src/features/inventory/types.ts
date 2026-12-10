export type InventoryFilter = 'all' | 'low' | 'out' | 'untracked';

export interface InventoryVariant {
  id: string;
  group: string;
  label: string;
  quantity: number | null;
  held: number;
}

export interface InventoryItem {
  id: string;
  title: string;
  coverUrl: string | null;
  sku: string | null;
  status: 'pending_review' | 'active' | 'paused' | 'sold_out';
  trackQuantity: boolean;
  stockQuantity: number | null;
  lowStockThreshold: number | null;
  held: number;
  low: boolean;
  variants: InventoryVariant[];
}

export interface InventoryCounts {
  all: number;
  low: number;
  out: number;
  untracked: number;
}

export interface LowStockAlert {
  id: string;
  productId: string;
  title: string;
  coverUrl: string | null;
  variationLabel: string | null;
  quantity: number;
  threshold: number;
  createdAt: string;
}

export interface Movement {
  id: string;
  kind: 'initial' | 'sale' | 'restock' | 'adjustment' | 'reservation_release';
  delta: number;
  quantityAfter: number;
  note: string | null;
  variationLabel: string | null;
  createdAt: string;
}

export interface StockUpdate {
  productId: string;
  variationValueId?: string | null;
  quantity: number;
  note?: string;
}

/** One number the seller can change: a product's own stock or one counted option. */
export interface StockLine {
  key: string;
  productId: string;
  variationValueId: string | null;
  title: string;
  label: string | null;
  current: number;
  held: number;
  threshold: number | null;
}
