import type { BadgeTone } from '@/components/ui/Badge';
import type { OrderStatus, RefundStatus } from './types';

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  pending_payment: { label: 'Awaiting payment', tone: 'warning' },
  paid: { label: 'Paid', tone: 'info' },
  processing: { label: 'Preparing', tone: 'info' },
  shipped: { label: 'On the way', tone: 'purple' },
  delivered: { label: 'Delivered', tone: 'success' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  refunded: { label: 'Refunded', tone: 'neutral' },
  disputed: { label: 'In dispute', tone: 'danger' },
};

export const REFUND_STATUS: Record<RefundStatus, { label: string; tone: BadgeTone }> = {
  requested: { label: 'Waiting for the seller', tone: 'warning' },
  rejected: { label: 'Declined', tone: 'danger' },
  escalated: { label: 'With Quvex', tone: 'purple' },
  processing: { label: 'Refund on its way', tone: 'info' },
  refunded: { label: 'Refunded', tone: 'success' },
  failed: { label: 'Being looked into', tone: 'danger' },
  withdrawn: { label: 'Withdrawn', tone: 'neutral' },
};

/** The steps a buyer sees in the tracker. */
export const TRACK_STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: 'paid', label: 'Paid' },
  { status: 'processing', label: 'Preparing' },
  { status: 'shipped', label: 'On the way' },
  { status: 'delivered', label: 'Delivered' },
];

export const SELLER_ACTION_LABEL = { process: 'Start preparing', ship: 'Mark as shipped', deliver: 'Mark as delivered' } as const;

export const SELLER_TABS: Array<{ key: OrderStatus | 'all'; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'paid', label: 'New' },
  { key: 'processing', label: 'Preparing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'completed', label: 'Completed' },
  { key: 'refunded', label: 'Refunded' },
  { key: 'cancelled', label: 'Cancelled' },
];

/** Page widths for the buyer order screens. They grow with the screen instead of staying a phone-width column on desktop. */
export const ORDER_PAGE_WIDTH = 'mx-auto w-full max-w-2xl md:max-w-3xl xl:max-w-5xl 2xl:max-w-6xl';
export const ORDER_LIST_WIDTH = 'mx-auto w-full max-w-2xl md:max-w-3xl xl:max-w-4xl';
