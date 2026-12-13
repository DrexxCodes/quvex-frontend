import type { BadgeTone } from '@/components/ui';
import type { BusinessStatus, TargetType } from './types';

export const STATUS_TONE: Record<BusinessStatus, BadgeTone> = { pending: 'warning', active: 'success', suspended: 'danger', banned: 'danger' };
export const STATUS_LABEL: Record<BusinessStatus, string> = { pending: 'Pending', active: 'Active', suspended: 'Suspended', banned: 'Banned' };
export const TARGET_LABEL: Record<TargetType, string> = { product: 'Product', lodge: 'Lodge', roommate_post: 'Roommate post', seller: 'Store', chat_user: 'Chat user', chat_room: 'Chat room' };
export const REASON_LABEL: Record<string, string> = { scam: 'Looks like a scam', fake: 'Fake or misleading', unsafe: 'Unsafe', wrong_info: 'Wrong information', already_taken: 'Already taken', abuse: 'Abusive', off_platform: 'Wants to chat or pay outside Quvex', spam: 'Spam', other: 'Other' };

/** "business.suspend" -> "Suspended a store". Unknown actions fall back to the raw name so nothing is hidden. */
export const ACTION_LABEL: Record<string, string> = {
  'business.suspend': 'Suspended a store',
  'business.ban': 'Banned a store',
  'business.restore': 'Restored a store',
  'business.approve': 'Approved a store',
  'business.suspension_expired': 'Suspension ended automatically',
  'report.dismiss': 'Dismissed a report',
  'report.takedown': 'Took something down after a report',
};
