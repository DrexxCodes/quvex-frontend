import type { OrderReviewData } from '@/features/reviews/types';
import type { BadgeKind } from '@/components/ui/VerifiedBadge';

export type LodgeStatus = 'draft' | 'pending_review' | 'active' | 'rejected' | 'paused' | 'rented' | 'expired' | 'archived';
export type RoomType = 'single_room' | 'self_contain' | 'shared_room' | 'two_bedroom' | 'three_bedroom' | 'flat' | 'other';
export type LodgeSort = 'new' | 'price_asc' | 'price_desc';
export type LodgeAction = 'publish' | 'pause' | 'mark_rented' | 'relist' | 'renew' | 'archive' | 'restore';
export type Availability = 'available' | 'reserved' | 'rented' | 'expired';
export type AgentKind = 'merchant' | 'lodge_agent' | 'student';

export interface Media {
  id: string;
  kind: 'image' | 'video';
  url: string;
  sortOrder: number;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export interface LodgeCardData {
  id: string;
  slug: string;
  title: string;
  coverUrl: string | null;
  totalKobo: number;
  annualRentKobo: number;
  roomType: RoomType | null;
  state: string | null;
  campus: string | null;
  zone: string | null;
  publishedAt: string | null;
  agent: { username: string; storeName: string; logoUrl: string | null; kind: AgentKind; badge: BadgeKind | null };
}

export interface LodgeDetail extends LodgeCardData {
  description: string;
  institution: string | null;
  address: string | null;
  cautionFeeKobo: number;
  agencyFeeKobo: number;
  amenities: string[];
  media: Media[];
  expiresAt: string | null;
  availability: Availability;
  quote: { subtotalKobo: number; serviceFeeKobo: number; totalKobo: number };
  autoReleaseDays: number;
  agentInfo: { username: string; storeName: string; logoUrl: string | null; kind: AgentKind; badge: BadgeKind | null; joinedAt: string };
}

export interface BrowseFilters {
  q: string;
  roomType: RoomType | '';
  campusId: string;
  zoneId: string;
  minNaira: string;
  maxNaira: string;
  sort: LodgeSort;
}

export interface Issue {
  field: 'title' | 'description' | 'rent' | 'total' | 'location' | 'media';
  message: string;
}

export interface SellerLodge {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: LodgeStatus;
  roomType: RoomType | null;
  annualRentKobo: number;
  cautionFeeKobo: number;
  agencyFeeKobo: number;
  totalKobo: number;
  state: string | null;
  institution: string | null;
  campus: string | null;
  zone: string | null;
  address: string | null;
  amenities: string[];
  coverUrl: string | null;
  zoneId: string | null;
  media: Media[];
  rejectionReason: string | null;
  submittedAt: string | null;
  publishedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  publishIssues: Issue[];
  escrow: { id: string; status: string } | null;
}

export type SellerLodgeItem = Pick<SellerLodge, 'id' | 'slug' | 'title' | 'status' | 'coverUrl' | 'totalKobo' | 'annualRentKobo' | 'campus' | 'zone' | 'state' | 'roomType' | 'expiresAt' | 'updatedAt' | 'rejectionReason'>;

export interface LodgeInput {
  title: string;
  description: string;
  roomType: RoomType | null;
  annualRentKobo: number;
  cautionFeeKobo: number;
  agencyFeeKobo: number;
  state: string | null;
  institution: string | null;
  campus: string | null;
  zone: string | null;
  address: string | null;
  amenities: string[];
  media: Array<{ kind: 'image' | 'video'; url: string }>;
  zoneId: string | null;
}

// ----------------------------------------------------------------------------- escrow
export type EscrowStatus = 'pending_payment' | 'held' | 'disputed' | 'released' | 'refunded' | 'cancelled';
export type RefundState = 'none' | 'pending' | 'processing' | 'done' | 'failed';
export type Party = 'buyer' | 'seller' | 'admin';
export type Outcome = 'release' | 'partial_refund' | 'refund';

export interface BookingSummary {
  id: string;
  number: string;
  status: EscrowStatus;
  title: string;
  coverUrl: string | null;
  totalKobo: number;
  createdAt: string;
  releaseAt: string | null;
  refundStatus: RefundState;
  storeName: string;
  buyerEmail?: string;
}

export interface DisputeMessage {
  id: string;
  authorRole: Party;
  body: string;
  photos: string[];
  createdAt: string;
}

export interface Dispute {
  id: string;
  status: 'open' | 'resolved' | 'withdrawn';
  openedByRole: 'buyer' | 'seller';
  reason: string;
  outcome: Outcome | null;
  refundKobo: number;
  resolutionNote: string | null;
  createdAt: string;
  resolvedAt: string | null;
  messages: DisputeMessage[];
}

export interface Booking extends BookingSummary {
  party: Party;
  listing: { id: string | null; slug: string | null; location: string };
  amounts: { annualRentKobo: number; cautionFeeKobo: number; agencyFeeKobo: number; subtotalKobo: number; serviceFeeKobo: number; totalKobo: number };
  feeMode: 'absorb' | 'pass';
  platformFeeKobo?: number;
  sellerNetKobo?: number;
  paidAt: string | null;
  disputedAt: string | null;
  releasedAt: string | null;
  resolvedAt: string | null;
  resolution: string | null;
  releasedKobo: number;
  refundedKobo: number;
  refundFailure: string | null;
  agent: { storeName: string; username: string; logoUrl: string | null; badge: BadgeKind | null; phone: string | null; whatsapp: string | null };
  buyer: { name: string; email: string; phone: string };
  events: Array<{ id: string; kind: string; message: string; actorRole: string | null; createdAt: string }>;
  dispute: Dispute | null;
  autoReleaseDays: number;
  /** The student's review of the agent, once given. */
  review: OrderReviewData | null;
  can: { review: boolean; editReview: boolean; confirm: boolean; openDispute: boolean; withdrawDispute: boolean; addNote: boolean; resolve: boolean; retryRefund: boolean };
}

export interface CheckoutStart {
  escrowId: string;
  reference: string;
  authorizationUrl: string;
  totalKobo: number;
}

export interface PayOutcome {
  status: 'paid' | 'pending' | 'failed';
  escrowId: string | null;
  reference: string;
  reason?: 'listing_taken';
}

export interface ReviewItem {
  id: string;
  title: string;
  coverUrl: string | null;
  totalKobo: number;
  zone: string | null;
  campus: string | null;
  storeName: string;
  submittedAt: string | null;
}

export interface ReviewDetail {
  lodge: SellerLodge;
  business: { id: string; storeName: string; username: string; kind: AgentKind; status: string; contactPhone: string; createdAt: string };
}

export type AdminQueue = 'disputed' | 'held' | 'refunds' | 'history';
