import type { PlatformSettings } from '@/features/settings';
import type { SellerProduct } from '@/features/product/types';

export type PaystackMode = 'test' | 'live';

export interface SecretStatus {
  set: boolean;
  /** Masked by the server (`sk_live_••••••••3f9a`). The real key is never sent to the browser. */
  hint: string | null;
  updatedAt: string | null;
}

export interface PaystackStatus {
  configured: boolean;
  mode: PaystackMode | null;
  publicKey: SecretStatus;
  secretKey: SecretStatus;
  webhookSecret: SecretStatus;
}

export interface KeyTestReport {
  result: 'valid' | 'invalid' | 'unreachable' | 'not_configured';
  mode: PaystackMode | null;
  message: string;
  publicKeyMatches: boolean | null;
  checkedAt: string;
}

export interface KeysInput {
  publicKey?: string;
  secretKey?: string;
  webhookSecret?: string;
}

export interface AdminSummary {
  pendingProducts: number;
  /** Refunds waiting for an admin (escalated, or failed to start). */
  escalatedRefunds: number;
  /** Lodges waiting for review, disputes waiting for a decision, bookings with money held in escrow. */
  pendingLodges: number;
  openDisputes: number;
  heldEscrows: number;
  /** What buyers paid that Quvex holds right now: waiting for release, and frozen by a dispute. */
  escrowHeldKobo: number;
  escrowDisputedKobo: number;
  pendingVerifications: number;
  pendingRoommates: number;
  /** Reports waiting for an admin, and stores currently suspended or banned. */
  openReports: number;
  suspendedBusinesses: number;
  paystack: { configured: boolean; mode: PaystackMode | null };
  settings: PlatformSettings;
}

export interface ReviewBusiness {
  id: string;
  storeName: string;
  username: string;
  status: string;
  kind: 'merchant' | 'lodge_agent' | 'student';
  logoUrl: string | null;
}

export interface QueueItem {
  id: string;
  title: string;
  coverUrl: string | null;
  priceKobo: number | null;
  categoryName: string | null;
  submittedAt: string;
  business: ReviewBusiness;
}

export interface QueuePage {
  items: QueueItem[];
  nextCursor: string | null;
  total: number;
}

export interface ReviewDetail {
  product: SellerProduct;
  business: ReviewBusiness;
}
