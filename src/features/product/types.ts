import type { ProductCondition } from '@/features/catalog';

export type ProductStatus = 'draft' | 'pending_review' | 'active' | 'rejected' | 'paused' | 'sold_out' | 'archived';
export type MediaKind = 'image' | 'video';
export type StatusAction = 'publish' | 'pause' | 'mark_sold' | 'archive' | 'restore';

export interface PublishIssue {
  field: 'title' | 'description' | 'category' | 'price' | 'compareAt' | 'media' | 'stock' | 'variations';
  message: string;
}

export interface MediaItem {
  id: string;
  kind: MediaKind;
  url: string;
  sortOrder: number;
}

export interface VariationValue {
  id: string;
  label: string;
  /** Integer kobo added to the base price. */
  priceAdjustmentKobo: number;
  quantity: number | null;
  skuSuffix: string | null;
  imageUrl: string | null;
  sortOrder: number;
}

export interface VariationGroup {
  id: string;
  name: string;
  required: boolean;
  sortOrder: number;
  values: VariationValue[];
}

/** A product as the seller sees it (backend `SellerProduct`). Money is integer kobo. */
export interface SellerProduct {
  id: string;
  status: ProductStatus;
  title: string;
  description: string | null;
  priceKobo: number | null;
  compareAtPriceKobo: number | null;
  priceRange: { minKobo: number; maxKobo: number } | null;
  categoryId: string | null;
  subCategoryId: string | null;
  category: { id: string; name: string; slug: string } | null;
  subCategory: { id: string; name: string; slug: string } | null;
  condition: ProductCondition;
  tags: string[];
  sku: string | null;
  trackQuantity: boolean;
  stockQuantity: number | null;
  lowStockThreshold: number | null;
  lowStock: boolean;
  fulfilmentNote: string | null;
  rejectionReason: string | null;
  /** The one-time upload fee is paid for this listing. */
  uploadPaid: boolean;
  coverUrl: string | null;
  media: MediaItem[];
  variationGroups: VariationGroup[];
  publishIssues: PublishIssue[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface ProductListItem {
  id: string;
  status: ProductStatus;
  title: string;
  priceKobo: number | null;
  priceMaxKobo: number | null;
  coverUrl: string | null;
  categoryName: string | null;
  trackQuantity: boolean;
  stockQuantity: number | null;
  lowStockThreshold: number | null;
  lowStock: boolean;
  variationCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductCounts {
  all: number;
  draft: number;
  pending_review: number;
  active: number;
  rejected: number;
  paused: number;
  sold_out: number;
  archived: number;
  lowStock: number;
}

export interface ProductListPage {
  items: ProductListItem[];
  nextCursor: string | null;
  counts: ProductCounts;
}

/** Body of POST and PUT /seller/products. Same shape the backend validates. */
export interface ProductPayload {
  title: string;
  description: string | null;
  categoryId: string | null;
  subCategoryId: string | null;
  priceKobo: number | null;
  compareAtPriceKobo: number | null;
  condition: ProductCondition;
  tags: string[];
  sku: string | null;
  trackQuantity: boolean;
  stockQuantity: number | null;
  lowStockThreshold: number | null;
  fulfilmentNote: string | null;
  media: Array<{ kind: MediaKind; url: string }>;
  variationGroups: Array<{
    id?: string;
    name: string;
    required: boolean;
    values: Array<{ id?: string; label: string; priceAdjustmentKobo: number; quantity: number | null; skuSuffix: string | null; imageUrl: string | null }>;
  }>;
}

export interface UploadCheckout {
  reference: string;
  authorizationUrl: string;
  amountKobo: number;
}

export interface PaymentCheck {
  status: 'paid' | 'pending' | 'failed';
  amountKobo: number;
  reference: string;
}
