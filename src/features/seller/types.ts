import type { BadgeKind } from '@/components/ui/VerifiedBadge';
import type { EscrowHeld } from '@/features/wallet/types';

export type SellerKind = 'merchant' | 'lodge_agent' | 'student';

/** The seller block on a product page (GET /catalog/products/:id). */
export interface SellerBrief {
  username: string;
  storeName: string;
  logoUrl: string | null;
  kind: SellerKind;
  /** The colour-coded verification badge, or null. */
  badge: BadgeKind | null;
  /** Approved and in good standing: the "Active" marker. */
  active: boolean;
  joinedAt: string;
  productCount: number;
  /** Null until the first review. Average to one decimal and how many buyers rated. */
  rating: { average: number; count: number } | null;
}

/** A storefront header (GET /catalog/sellers/:username). */
export interface SellerProfile extends SellerBrief {
  /** The store's id, so a shopper can report it. */
  id: string;
  bannerUrl: string | null;
  bio: string | null;
  soldCount: number;
}

export interface Totals {
  grossKobo: number;
  feesKobo: number;
  refundsKobo: number;
  netKobo: number;
  orders: number;
  itemsSold: number;
  averageOrderKobo: number;
}

export interface SeriesPoint {
  day: string;
  grossKobo: number;
  netKobo: number;
  orders: number;
}

export interface Overview {
  range: { from: string; to: string; days: number };
  previousRange: { from: string; to: string };
  totals: Totals;
  previous: Totals;
  series: SeriesPoint[];
  orderStatus: Array<{ status: string; count: number }>;
  categories: Array<{ name: string; revenueKobo: number; share: number }>;
  topProducts: Array<{ productId: string | null; title: string; coverUrl: string | null; units: number; revenueKobo: number }>;
  /** Lodge money paid but not yet released (right now, not for the range). */
  escrow: EscrowHeld;
}
