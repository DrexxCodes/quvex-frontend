export type ProductSort = 'new' | 'price_asc' | 'price_desc' | 'popular';
export type ProductCondition = 'new' | 'used' | 'refurbished';

export interface SubCategory {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  /** Key into CATEGORY_ICONS. */
  icon: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  /** One stored field, kept by database triggers: the home screen needs no counting query. */
  productCount: number;
  subCategories: SubCategory[];
}

export interface ProductCardData {
  id: string;
  title: string;
  /** Integer kobo. */
  priceKobo: number;
  compareAtPriceKobo: number | null;
  coverUrl: string | null;
  condition: ProductCondition;
  inStock: boolean;
  /** True when the buyer must pick an option (size, colour...) first, so the card links to the product page instead of adding it. */
  needsOptions: boolean;
  seller: { username: string; storeName: string; logoUrl: string | null };
}

export interface ProductPage {
  items: ProductCardData[];
  nextCursor: string | null;
}

/** Browse filters as the shopper sees them. Prices are whole naira here and become kobo at the API edge. */
export interface BrowseFilters {
  q: string;
  sub: string | null;
  minNaira: number | null;
  maxNaira: number | null;
  condition: ProductCondition[];
  inStock: boolean;
  sort: ProductSort;
}
