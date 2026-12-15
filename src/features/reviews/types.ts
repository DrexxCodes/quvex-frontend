export interface SellerRating {
  average: number;
  count: number;
}

export interface ReviewItem {
  /** What was bought: a product, or a lodge. */
  kind: 'product' | 'lodge';
  /** Null when the product was removed or is no longer listed: show the name, no link. */
  productId: string | null;
  /** The lodge's page address, null for a product or a lodge that is no longer listed. */
  lodgeSlug: string | null;
  title: string;
}

export interface Review {
  id: string;
  rating: number;
  body: string | null;
  /** First name and last initial: "Ada O." */
  reviewerName: string;
  createdAt: string;
  /** Set when the buyer changed their review after posting it. */
  editedAt: string | null;
  items: ReviewItem[];
}

export interface ReviewPage {
  /** The store's current average and total, or null before the first review. */
  summary: SellerRating | null;
  items: Review[];
  nextCursor: string | null;
}

/** The review an order or lodge booking carries, for its own page. */
export interface OrderReviewData {
  rating: number;
  body: string | null;
  createdAt: string;
  editedAt: string | null;
  /** Until when the buyer can still change it. Null when they cannot (time is up, editing is off, it was removed, or you are not the buyer). */
  editableUntil: string | null;
  /** Quvex took it down. */
  removed: boolean;
  removalReason: string | null;
}

/** What a review belongs to: an order (products) or a lodge booking. */
export interface ReviewTarget {
  kind: 'order' | 'lodge';
  id: string;
}

/** A review as an admin sees it. */
export interface AdminReview {
  id: string;
  kind: 'order' | 'lodge';
  /** The order number or lodge booking number it came from. */
  reference: string;
  rating: number;
  body: string | null;
  reviewerName: string;
  reviewerEmail: string | null;
  createdAt: string;
  editedAt: string | null;
  titles: string[];
  removed: { at: string; reason: string } | null;
}
