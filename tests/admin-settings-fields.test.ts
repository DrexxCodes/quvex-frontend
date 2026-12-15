import { describe, expect, it } from 'vitest';
import { NUMBER_FIELDS, parseField, toText } from '../src/features/admin/settings-fields';
import type { PlatformSettings } from '../src/features/settings';

const field = (key: string) => NUMBER_FIELDS.find((f) => f.key === key)!;
const settings: PlatformSettings = {
  approvalRequiredProducts: false, approvalRequiredLodges: false, uploadPaymentEnabled: false, uploadPaymentAmountKobo: 50_000,
  feePercentBps: 750, feeFlatKobo: 15_050, shippingFeeKobo: 250_000, holdPeriodDays: 3, minWithdrawalKobo: 100_000, payoutFeePayer: 'seller', payoutApproval: 'manual',
  pinLockoutMinutes: 60, reservationMinutes: 15, lodgeAutoReleaseDays: 7, listingExpiryDays: 30,
  refundWindowDays: 7, refundSellerResponseDays: 3, orderAutoConfirmDays: 7, reviewEditWindowHours: 48,
  kycRequiredSellers: true, kycPurgeDays: 30, roommateExpiryDays: 14, approvalRequiredRoommates: false,
};

describe('settings fields', () => {
  it('shows stored values the way people type them', () => {
    expect(toText(field('feePercentBps'), settings)).toBe('7.5');
    expect(toText(field('feeFlatKobo'), settings)).toBe('150.50');
    expect(toText(field('minWithdrawalKobo'), settings)).toBe('1000');
    expect(toText(field('holdPeriodDays'), settings)).toBe('3');
  });

  it('parses percent to basis points without float drift', () => {
    expect(parseField(field('feePercentBps'), '7.5')).toEqual({ value: 750 });
    expect(parseField(field('feePercentBps'), '0.29')).toEqual({ value: 29 });
    expect(parseField(field('feePercentBps'), '1.005')).toHaveProperty('error');
    expect(parseField(field('feePercentBps'), '50.01')).toHaveProperty('error');
    expect(parseField(field('feePercentBps'), '-1')).toHaveProperty('error');
  });

  it('parses naira to kobo and enforces the backend limits', () => {
    expect(parseField(field('feeFlatKobo'), '1,500.5')).toEqual({ value: 150_050 });
    expect(parseField(field('feeFlatKobo'), '0')).toEqual({ value: 0 });
    expect(parseField(field('feeFlatKobo'), '100001')).toHaveProperty('error');
    expect(parseField(field('minWithdrawalKobo'), '0')).toHaveProperty('error');
    expect(parseField(field('minWithdrawalKobo'), 'abc')).toHaveProperty('error');
  });

  it('days and minutes are whole numbers inside their range', () => {
    expect(parseField(field('holdPeriodDays'), '0')).toEqual({ value: 0 });
    expect(parseField(field('holdPeriodDays'), '91')).toHaveProperty('error');
    expect(parseField(field('holdPeriodDays'), '2.5')).toHaveProperty('error');
    expect(parseField(field('pinLockoutMinutes'), '0')).toHaveProperty('error');
    expect(parseField(field('listingExpiryDays'), '')).toHaveProperty('error');
  });

  it('round trips every default', () => {
    for (const f of NUMBER_FIELDS) expect(parseField(f, toText(f, settings)), f.key).toEqual({ value: settings[f.key] });
  });
});
