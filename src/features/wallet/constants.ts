import type { BadgeTone } from '@/components/ui/Badge';
import type { DayState, WithdrawalStatus } from './types';

/** Calendar day states (PRD 5.8.1). Colour is always paired with the word and a shape letter, never colour alone. */
export const DAY_STATE: Record<DayState, { label: string; tone: BadgeTone; cell: string; dot: string }> = {
  withdrawable: { label: 'Withdrawable', tone: 'success', cell: 'bg-success-soft text-success', dot: 'bg-success' },
  pending: { label: 'Pending', tone: 'warning', cell: 'bg-warning-soft text-warning', dot: 'bg-warning' },
  partial: { label: 'Partly ready', tone: 'info', cell: 'bg-info-soft text-info', dot: 'bg-info' },
  withdrawn: { label: 'Withdrawn', tone: 'neutral', cell: 'bg-neutral-soft text-neutral', dot: 'bg-neutral' },
  frozen: { label: 'Frozen', tone: 'danger', cell: 'bg-danger-soft text-danger', dot: 'bg-danger' },
};

export const WITHDRAWAL_STATUS: Record<WithdrawalStatus, { label: string; tone: BadgeTone }> = {
  pending_approval: { label: 'Waiting for approval', tone: 'warning' },
  processing: { label: 'On its way', tone: 'info' },
  success: { label: 'Paid', tone: 'success' },
  failed: { label: 'Failed, money returned', tone: 'danger' },
  reversed: { label: 'Reversed, money returned', tone: 'danger' },
  rejected: { label: 'Declined, money returned', tone: 'danger' },
};

export const LEDGER_KINDS = [
  { key: '', label: 'All' },
  { key: 'sale', label: 'Sales' },
  { key: 'platform_fee', label: 'Platform fees' },
  { key: 'refund', label: 'Refunds' },
  { key: 'upload_fee', label: 'Upload fees' },
  { key: 'payout', label: 'Payouts' },
  { key: 'payout_fee', label: 'Payout fees' },
] as const;
