import type { BadgeKind } from '@/components/ui/VerifiedBadge';
import type { OrderReviewData } from '@/features/reviews/types';

export type OrderStatus = 'pending_payment' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'refunded' | 'disputed';
export type Fulfilment = 'delivery' | 'pickup';
export type SellerAction = 'process' | 'ship' | 'deliver';
export type RefundStatus = 'requested' | 'rejected' | 'escalated' | 'processing' | 'refunded' | 'failed' | 'withdrawn';

export interface OrderSummary {
  id: string;
  orderNumber: string;
  /** The purchase this order belongs to. Every seller's order bought together shares it. */
  checkoutId: string;
  /** The buyer's one Order ID for the whole purchase. */
  checkoutNumber: string;
  status: OrderStatus;
  storeName: string;
  storeBadge: BadgeKind | null;
  totalKobo: number;
  /** The part of the total that was delivery. 0 for pickup or free delivery. */
  shippingFeeKobo: number;
  fulfilment: Fulfilment;
  refundedKobo: number;
  itemCount: number;
  firstItem: string | null;
  firstCover: string | null;
  openRefunds: number;
  createdAt: string;
  /** Seller lists only. */
  buyerEmail?: string;
  contactName?: string;
}

export interface OrderItem {
  id: string;
  productId: string | null;
  title: string;
  coverUrl: string | null;
  sku: string | null;
  quantity: number;
  unitPriceKobo: number;
  lineTotalKobo: number;
  selections: Array<{ groupId: string; group: string; valueId: string; label: string; adjustmentKobo: number }>;
  refundedQuantity: number;
}

export interface Refund {
  id: string;
  orderId: string;
  orderNumber: string;
  source: 'buyer' | 'admin' | 'system';
  status: RefundStatus;
  reason: string;
  photos: string[];
  items: Array<{ orderItemId: string; quantity: number; title: string }>;
  amountKobo: number;
  restock: boolean;
  decidedRole: 'seller' | 'admin' | 'system' | null;
  decisionNote: string | null;
  decidedAt: string | null;
  escalatedAt: string | null;
  escalationNote: string | null;
  failureReason: string | null;
  createdAt: string;
  refundedAt: string | null;
  can: { sellerDecide: boolean; escalate: boolean };
}

export interface AdminRefund extends Refund {
  storeName: string;
  buyerEmail: string;
}

export interface OrderDetail {
  id: string;
  orderNumber: string;
  checkoutId: string;
  checkoutNumber: string;
  status: OrderStatus;
  storeName: string;
  storeBadge: BadgeKind | null;
  subtotalKobo: number;
  serviceFeeKobo: number;
  shippingFeeKobo: number;
  fulfilment: Fulfilment;
  /** Pickup orders: where the buyer collects. */
  pickupAddress: string | null;
  totalKobo: number;
  refundedKobo: number;
  trackingNote: string | null;
  createdAt: string;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  completedAt: string | null;
  contact: { name: string; email: string; phone: string };
  /** Null for pickup orders. */
  delivery: null | { address: string; city: string; state: string; landmark: string | null; note: string | null };
  items: OrderItem[];
  events: Array<{ id: string; kind: string; message: string; actorRole: string | null; createdAt: string }>;
  refunds: Refund[];
  /** The buyer's rating of the seller for this order, once given. */
  review: OrderReviewData | null;
  sellerNetKobo?: number;
  can: { review: boolean; editReview: boolean; confirmReceived: boolean; requestRefund: boolean; refundWindowEndsAt: string | null; sellerAction: SellerAction | null };
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

/** How a buyer proves an order is theirs when they have no account: the signed link token. */
export interface Access {
  /** Supabase access token of a signed-in buyer. */
  token?: string | null;
  /** The order link token (guests, or anyone opening the emailed link). */
  orderToken?: string | null;
}
