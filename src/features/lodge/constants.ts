import type { BadgeTone } from '@/components/ui/Badge';
import type { Availability, EscrowStatus, LodgeSort, LodgeStatus, RoomType } from './types';

export const MEDIA_BUCKET = 'product-media';
export const EVIDENCE_BUCKET = 'refund-evidence';
export const LIMITS = { images: 8, minPhotos: 3, videoSeconds: 15, amenities: 20, description: 5000, evidencePhotos: 4 } as const;
export const UNTITLED = 'Untitled lodge';

export const ROOM_LABEL: Record<RoomType, string> = {
  single_room: 'Single room',
  self_contain: 'Self-contain',
  shared_room: 'Shared room',
  two_bedroom: '2 bedroom',
  three_bedroom: '3 bedroom',
  flat: 'Flat',
  other: 'Other',
};
export const ROOM_TYPES = Object.keys(ROOM_LABEL) as RoomType[];

export const SORT_LABEL: Record<LodgeSort, string> = { new: 'Newest', price_asc: 'Price: low to high', price_desc: 'Price: high to low' };

export const AMENITY_SUGGESTIONS = ['Water supply', 'Prepaid light', 'Fenced compound', 'Security', 'Tiled floor', 'Wardrobe', 'Own kitchen', 'Own bathroom', 'Parking', 'Generator', 'Wi-Fi ready', 'Close to campus'] as const;

export const STATUS_LABEL: Record<LodgeStatus, string> = {
  draft: 'Draft', pending_review: 'In review', active: 'Live', rejected: 'Rejected', paused: 'Paused', rented: 'Rented', expired: 'Expired', archived: 'Archived',
};
export const STATUS_TONE: Record<LodgeStatus, BadgeTone> = {
  draft: 'neutral', pending_review: 'warning', active: 'success', rejected: 'danger', paused: 'neutral', rented: 'info', expired: 'warning', archived: 'neutral',
};
export const STATUS_TABS: Array<{ id: LodgeStatus | 'all'; label: string }> = [
  { id: 'all', label: 'All' }, { id: 'active', label: 'Live' }, { id: 'draft', label: 'Drafts' }, { id: 'pending_review', label: 'In review' }, { id: 'rented', label: 'Rented' }, { id: 'expired', label: 'Expired' }, { id: 'paused', label: 'Paused' },
];

export const AVAILABILITY_COPY: Record<Exclude<Availability, 'available'>, { title: string; body: string }> = {
  reserved: { title: 'Someone is paying for this lodge', body: 'It is held for a few minutes. If they do not finish, you can book it.' },
  rented: { title: 'This lodge has been taken', body: 'Another student secured it. Browse similar lodges below.' },
  expired: { title: 'This listing has expired', body: 'The agent has not renewed it. Browse other lodges.' },
};

export const ESCROW_LABEL: Record<EscrowStatus, string> = {
  pending_payment: 'Awaiting payment', held: 'Held in escrow', disputed: 'In dispute', released: 'Released to agent', refunded: 'Refunded', cancelled: 'Cancelled',
};
export const ESCROW_TONE: Record<EscrowStatus, BadgeTone> = {
  pending_payment: 'warning', held: 'info', disputed: 'danger', released: 'success', refunded: 'purple', cancelled: 'neutral',
};

export const SELLER_TABS: Array<{ id: EscrowStatus | 'all'; label: string }> = [
  { id: 'all', label: 'All' }, { id: 'held', label: 'Held' }, { id: 'disputed', label: 'Disputes' }, { id: 'released', label: 'Released' }, { id: 'refunded', label: 'Refunded' },
];
export const ADMIN_TABS = [
  { id: 'disputed', label: 'Disputes' }, { id: 'held', label: 'Held' }, { id: 'refunds', label: 'Refunds to send' }, { id: 'history', label: 'History' },
] as const;

export const SAFETY_POINTS = [
  'Pay only through Quvex. Your money is held in escrow until you confirm you got what you paid for.',
  'Visit the lodge before you confirm. Once you confirm, the agent is paid.',
  'Never send money to an agent outside the app. We cannot protect those payments.',
] as const;
