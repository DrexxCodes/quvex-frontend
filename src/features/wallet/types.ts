export type DayState = 'withdrawable' | 'pending' | 'partial' | 'withdrawn' | 'frozen';
export type FeeMode = 'absorb' | 'pass';
export type FreezeScope = 'seller_day' | 'global_day' | 'payout_date';
export type WithdrawalStatus = 'pending_approval' | 'processing' | 'success' | 'failed' | 'reversed' | 'rejected';

export interface Block {
  code: string;
  message: string;
}
export interface FreezeInfo {
  scope: FreezeScope;
  reason: string;
  resumesOn: string | null;
}

export interface CalendarDay {
  day: string;
  orders: number;
  grossKobo: number;
  feesKobo: number;
  refundsKobo: number;
  netKobo: number;
  withdrawableKobo: number;
  pendingKobo: number;
  heldKobo: number;
  withdrawnKobo: number;
  owedKobo: number;
  unlocksAt: string | null;
  state: DayState | null;
  freeze: FreezeInfo | null;
}

export interface Calendar {
  month: string;
  days: CalendarDay[];
  summary: { salesKobo: number; withdrawableKobo: number; pendingKobo: number; withdrawnKobo: number };
  viewOnly: { blocked: Block | null; payoutDateFreeze: FreezeInfo | null; pinLockedUntil: string | null };
}

export interface Withdrawal {
  id: string;
  saleDay: string;
  amountKobo: number;
  feeKobo: number;
  feePayer: 'platform' | 'seller';
  payoutKobo: number;
  status: WithdrawalStatus;
  bankName: string;
  accountNumber: string;
  accountName: string;
  failureReason: string | null;
  createdAt: string;
  completedAt: string | null;
}
export interface AdminWithdrawal extends Withdrawal {
  businessId: string;
  storeName: string;
  reference: string;
}

export interface DayDetail {
  day: string;
  totals: CalendarDay;
  orders: Array<{ orderId: string; orderNumber: string; buyerEmail: string; netKobo: number; status: string; availableAt: string; withdrawn: boolean; kind: 'order' | 'lodge' }>;
  withdrawals: Withdrawal[];
  payout: { amountKobo: number; feeKobo: number; feePayer: 'platform' | 'seller'; receiveKobo: number; minimumKobo: number };
  blocked: Block | null;
}

export interface SecurityState {
  pinSet: boolean;
  pinLength: number | null;
  questionsSet: boolean;
  pinLockedUntil: string | null;
  resetLockedUntil: string | null;
  myQuestions: Array<{ id: string; question: string }>;
}

/** Lodge money paid by students but not yet released. Net of the Quvex fee for a seller. Not part of the balances until released. */
export interface EscrowHeld {
  heldKobo: number;
  disputedKobo: number;
  heldCount: number;
  disputedCount: number;
  nextReleaseAt: string | null;
}

export interface WalletSummary {
  escrow: EscrowHeld;
  balances: { withdrawableKobo: number; pendingKobo: number; heldKobo: number; withdrawnKobo: number; availableKobo: number; owedKobo: number };
  holdPeriodDays: number;
  minWithdrawalKobo: number;
  feeMode: FeeMode;
  security: SecurityState;
  blocked: Block | null;
}

export interface Bank {
  name: string;
  code: string;
}
export interface BankAccount {
  id: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
}
export interface Resolved {
  accountName: string;
  bankName: string;
  validationToken: string;
}
export interface Question {
  id: string;
  question: string;
}

export interface FeeBreakdown {
  feeMode: FeeMode;
  platformFeeKobo: number;
  serviceFeeKobo: number;
  buyerPaysKobo: number;
  sellerNetKobo: number;
}
export interface FeePreview {
  current: FeeMode;
  absorb: FeeBreakdown;
  pass: FeeBreakdown;
}

// ---- admin
export interface MoneySummary {
  owedToSellersKobo: number;
  pendingApprovalCount: number;
  pendingApprovalKobo: number;
  processingCount: number;
  platformFeesKobo: number;
  uploadFeesKobo: number;
  payoutFeeNetKobo: number;
  paystackBalanceKobo: number | null;
}
export interface LedgerEntry {
  id: string;
  kind: string;
  amountKobo: number;
  storeName: string | null;
  orderNumber: string | null;
  note: string | null;
  saleDay: string | null;
  availableAt: string;
  createdAt: string;
}
export interface Freeze {
  id: string;
  scope: FreezeScope;
  businessId: string | null;
  storeName: string | null;
  day: string | null;
  dateFrom: string | null;
  dateTo: string | null;
  reason: string;
  createdAt: string;
  liftedAt: string | null;
  liftReason: string | null;
}
export type NewFreeze =
  | { scope: 'seller_day'; businessId: string; day: string; reason: string }
  | { scope: 'global_day'; day: string; reason: string }
  | { scope: 'payout_date'; dateFrom: string; dateTo: string; reason: string };

export interface FeeTier {
  minKobo: number;
  maxKobo: number | null;
  feeKobo: number;
}
export interface FeeTable {
  tiers: FeeTier[];
  flatOverrideKobo: number | null;
}
export interface AdminQuestion {
  id: string;
  question: string;
  active: boolean;
  sortOrder: number;
}
export interface AdminSeller {
  id: string;
  storeName: string;
  username: string;
  status: string;
  balanceKobo: number;
  pinSet: boolean;
  pinLockedUntil: string | null;
  resetLockedUntil: string | null;
}
