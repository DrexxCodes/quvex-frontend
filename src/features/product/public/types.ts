import type { SellerBrief } from '@/features/seller';

/** A live product as a shopper sees it (GET /catalog/products/:id). Money is integer kobo. */
export interface ProductValue {
  id: string;
  label: string;
  priceAdjustmentKobo: number;
  soldOut: boolean;
  /** Units left of this option (null = not counted). */
  available: number | null;
}

export interface ProductGroup {
  id: string;
  name: string;
  required: boolean;
  values: ProductValue[];
}

export interface ProductDetail {
  id: string;
  title: string;
  description: string | null;
  priceKobo: number;
  compareAtPriceKobo: number | null;
  condition: 'new' | 'used' | 'refurbished';
  sku: string | null;
  tags: string[];
  coverUrl: string | null;
  media: Array<{ id: string; kind: 'image' | 'video'; url: string }>;
  status: 'active' | 'sold_out';
  /** Units that can still be bought at product level (null = not counted). */
  available: number | null;
  lowStock: boolean;
  category: { id: string; name: string; slug: string } | null;
  seller: SellerBrief;
  groups: ProductGroup[];
}

/** One chosen value per group: groupId -> valueId. */
export type Selection = Record<string, string>;
