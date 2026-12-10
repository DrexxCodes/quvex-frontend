import type { BadgeKind } from '@/components/ui/VerifiedBadge';

export type Gender = 'male' | 'female';
export type PreferredGender = Gender | 'any';
export type RoommateStatus = 'pending_review' | 'active' | 'rejected' | 'filled' | 'expired' | 'removed';
export type RoommateAction = 'renew' | 'fill' | 'remove';

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export interface RoommateCardData {
  id: string;
  ref: string;
  coverUrl: string | null;
  zone: string;
  campus: string;
  apartmentArea: string;
  moveInDate: string;
  rentSplitKobo: number;
  ownGender: Gender;
  preferredGender: PreferredGender;
  publishedAt: string | null;
  author: { name: string; badge: BadgeKind | null; avatarSeed: string };
}

export interface RoommatePostData extends RoommateCardData {
  houseNotes: string;
  photos: string[];
  expiresAt: string | null;
  status: RoommateStatus;
  institution: string;
  state: string;
}

export interface MyPost extends RoommatePostData {
  zoneId: string;
  contactPhone: string;
  whatsapp: string | null;
  rejectionReason: string | null;
}

export interface Filters {
  zoneId: string;
  campusId: string;
  /** "I am looking as": same-gender matching, remembered on this device. */
  lookingAs: Gender | '';
  gender: Gender | '';
  minNaira: string;
  maxNaira: string;
  moveInFrom: string;
  moveInTo: string;
}

export interface PostInput {
  zoneId: string;
  apartmentArea: string;
  moveInDate: string;
  houseNotes: string;
  ownGender: Gender;
  preferredGender: PreferredGender;
  rentSplitKobo: number;
  apartmentPaid: true;
  contactPhone: string;
  whatsapp: string | null;
  photos: string[];
}

export interface QueueItem {
  id: string;
  ref: string;
  coverUrl: string | null;
  zone: string;
  campus: string;
  apartmentArea: string;
  rentSplitKobo: number;
  authorName: string;
  createdAt: string;
  reports: number;
}

export type ReportTarget = 'roommate_post' | 'lodge' | 'product' | 'seller';
export type ReportReason = 'scam' | 'fake' | 'unsafe' | 'wrong_info' | 'already_taken' | 'abuse' | 'other';
