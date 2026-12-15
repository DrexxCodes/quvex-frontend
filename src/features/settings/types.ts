/** What the seller flow needs from the platform rules (backend `GET /settings/public`). */
export interface PublicSettings {
  approvalRequiredProducts: boolean;
  approvalRequiredLodges: boolean;
  uploadPaymentEnabled: boolean;
  /** Integer kobo. */
  uploadPaymentAmountKobo: number;
}

/** Every platform rule (backend `GET /admin/settings`). Money is integer kobo, percentages are basis points. */
export interface PlatformSettings extends PublicSettings {
  feePercentBps: number;
  feeFlatKobo: number;
  /** Flat delivery fee per seller order, integer kobo. 0 = free delivery. The seller keeps all of it. */
  shippingFeeKobo: number;
  holdPeriodDays: number;
  minWithdrawalKobo: number;
  payoutFeePayer: 'seller' | 'platform';
  payoutApproval: 'manual' | 'automatic';
  pinLockoutMinutes: number;
  reservationMinutes: number;
  lodgeAutoReleaseDays: number;
  listingExpiryDays: number;
  /** Days after delivery (else payment) a buyer can ask for a refund. */
  refundWindowDays: number;
  /** Days a seller has to answer a refund request before the buyer can escalate it. */
  refundSellerResponseDays: number;
  orderAutoConfirmDays: number;
  reviewEditWindowHours: number;
  /** New stores wait for ID approval before they can publish. */
  kycRequiredSellers: boolean;
  /** ID photos are deleted this many days after the decision. */
  kycPurgeDays: number;
  roommateExpiryDays: number;
  approvalRequiredRoommates: boolean;
}
