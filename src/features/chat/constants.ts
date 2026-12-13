import type { ItemType, ReportReason } from './types';

/** Shown above every conversation. The words are the client's. */
export const PAYMENT_WARNING = 'Payments should be made here in Quvex and users should report if a participant wants them to chat outside Quvex.';

export const ROOM_MAX = 10;
export const MESSAGE_MAX = 2000;

export const REPORT_REASONS: Array<{ id: ReportReason; label: string; hint: string }> = [
  { id: 'off_platform', label: 'Wants to chat or pay outside Quvex', hint: 'WhatsApp, bank transfer, a payment link' },
  { id: 'scam', label: 'Looks like a scam', hint: 'Fake listing, asks for money first' },
  { id: 'abuse', label: 'Abusive or threatening', hint: 'Insults, harassment, threats' },
  { id: 'spam', label: 'Spam', hint: 'Repeated ads or unwanted messages' },
  { id: 'unsafe', label: 'Unsafe', hint: 'Something that could put someone at risk' },
  { id: 'other', label: 'Something else', hint: 'Tell us in your own words' },
];

export const ITEM_LABEL: Record<ItemType, string> = { product: 'Products', lodge: 'Lodges', roommate_post: 'Roommate spaces' };
export const ITEM_LABEL_ONE: Record<ItemType, string> = { product: 'Product', lodge: 'Lodge', roommate_post: 'Roommate space' };

/** How far back a catch-up reaches before the newest saved message, so a message that landed late is not missed. */
export const SYNC_OVERLAP_MS = 2 * 60_000;
