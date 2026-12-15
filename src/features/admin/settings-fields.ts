import { koboToNairaText, nairaToKobo } from '@/lib/format';
import type { PlatformSettings } from '@/features/settings';

type Numeric = 'feePercentBps' | 'feeFlatKobo' | 'shippingFeeKobo' | 'holdPeriodDays' | 'minWithdrawalKobo' | 'pinLockoutMinutes' | 'reservationMinutes' | 'lodgeAutoReleaseDays' | 'listingExpiryDays' | 'refundWindowDays' | 'refundSellerResponseDays' | 'orderAutoConfirmDays' | 'reviewEditWindowHours' | 'kycPurgeDays' | 'roommateExpiryDays';

export interface NumberField {
  key: Numeric;
  label: string;
  hint: string;
  unit: 'percent' | 'naira' | 'days' | 'minutes' | 'hours';
  min: number;
  max: number;
}

/** Limits mirror the backend registry (modules/settings/registry.ts); the server checks again. Stage notes say where each rule starts to apply. */
export const NUMBER_FIELDS: NumberField[] = [
  { key: 'feePercentBps', label: 'Platform fee', hint: 'Percent taken from each sale (Stage 6).', unit: 'percent', min: 0, max: 50 },
  { key: 'feeFlatKobo', label: 'Flat fee per order', hint: 'Added to the percent fee (Stage 6).', unit: 'naira', min: 0, max: 100_000 },
  { key: 'shippingFeeKobo', label: 'Delivery fee per order', hint: 'Charged once for each seller order that is delivered. The seller keeps all of it. 0 means free delivery. Pickup is always free.', unit: 'naira', min: 0, max: 1_000_000 },
  { key: 'holdPeriodDays', label: 'Hold period', hint: 'Days earnings wait before they can be withdrawn.', unit: 'days', min: 0, max: 90 },
  { key: 'minWithdrawalKobo', label: 'Minimum withdrawal', hint: 'Smallest payout a seller can ask for.', unit: 'naira', min: 1, max: 10_000_000 },
  { key: 'pinLockoutMinutes', label: 'PIN lockout', hint: 'Minutes a wallet PIN stays locked after too many tries.', unit: 'minutes', min: 1, max: 1440 },
  { key: 'reservationMinutes', label: 'Stock reservation', hint: 'Minutes stock is held while a buyer pays.', unit: 'minutes', min: 1, max: 120 },
  { key: 'lodgeAutoReleaseDays', label: 'Lodge auto release', hint: 'Days before an unconfirmed lodge booking is released.', unit: 'days', min: 1, max: 60 },
  { key: 'listingExpiryDays', label: 'Listing expiry', hint: 'Days before a listing needs renewing.', unit: 'days', min: 1, max: 365 },
  { key: 'refundWindowDays', label: 'Refund window', hint: 'Days after delivery a buyer can ask for a refund.', unit: 'days', min: 1, max: 60 },
  { key: 'orderAutoConfirmDays', label: 'Auto-confirm delivery', hint: 'Days after delivery before an order is confirmed for the buyer, if they have not confirmed it or reported a problem.', unit: 'days', min: 1, max: 60 },
  { key: 'reviewEditWindowHours', label: 'Review edit window', hint: 'Hours after posting that a buyer can still change their review. 0 turns editing off.', unit: 'hours', min: 0, max: 720 },
  { key: 'refundSellerResponseDays', label: 'Seller response time', hint: 'Days a seller has to answer a refund before the buyer can escalate.', unit: 'days', min: 1, max: 30 },
  { key: 'kycPurgeDays', label: 'ID photo retention', hint: 'Days after a decision before ID photos are deleted automatically.', unit: 'days', min: 1, max: 365 },
  { key: 'roommateExpiryDays', label: 'Roommate post expiry', hint: 'Days before a roommate post needs renewing (14 or 21 is typical).', unit: 'days', min: 7, max: 60 },
];

export const UNIT_SUFFIX = { percent: '%', naira: '₦', days: 'days', minutes: 'min', hours: 'hours' } as const;

/** Setting value to what the input shows. */
export function toText(f: NumberField, s: PlatformSettings): string {
  const v = s[f.key];
  if (f.unit === 'percent') return String(v / 100);
  if (f.unit === 'naira') return koboToNairaText(v);
  return String(v);
}

/** What the input says to the setting value, or an error message. */
export function parseField(f: NumberField, text: string): { value: number } | { error: string } {
  const t = text.trim();
  if (t === '') return { error: 'Enter a number' };
  if (f.unit === 'naira') {
    const kobo = nairaToKobo(t);
    if (kobo === null) return { error: 'Enter an amount like 1,500 or 1500.50' };
    if (kobo < f.min * 100 || kobo > f.max * 100) return { error: `Between ${f.min} and ${f.max.toLocaleString('en-NG')}` };
    return { value: kobo };
  }
  const n = Number(t);
  if (!Number.isFinite(n)) return { error: 'Enter a number' };
  if (f.unit === 'percent') {
    const bps = Math.round(n * 100);
    if (Math.abs(n * 100 - bps) > 1e-9) return { error: 'At most 2 decimal places' };
    if (n < f.min || n > f.max) return { error: `Between ${f.min} and ${f.max}` };
    return { value: bps };
  }
  if (!Number.isInteger(n)) return { error: 'Whole numbers only' };
  if (n < f.min || n > f.max) return { error: `Between ${f.min} and ${f.max}` };
  return { value: n };
}

/** Naira text for the upload fee: at least N100 to switch it on (Paystack rejects tiny amounts). */
export const MIN_UPLOAD_FEE_KOBO = 10_000;
