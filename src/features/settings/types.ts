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
  holdPeriodDays: number;
  minWithdrawalKobo: number;
  payoutFeePayer: 'seller' | 'platform';
  payoutApproval: 'manual' | 'automatic';
  pinLockoutMinutes: number;
  reservationMinutes: number;
  lodgeAutoReleaseDays: number;
  listingExpiryDays: number;
}
