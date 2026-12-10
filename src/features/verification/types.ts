import type { BadgeKind } from '@/components/ui/VerifiedBadge';

export type VerificationKind = 'student' | 'merchant' | 'lodge_agent';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type IdType = 'student_id' | 'smart_card' | 'fees_receipt' | 'nin' | 'drivers_license' | 'voters_card' | 'passport';

export interface VerificationSummary {
  id: string;
  kind: VerificationKind;
  status: VerificationStatus;
  idType: IdType;
  rejectionReason: string | null;
  createdAt: string;
  decidedAt: string | null;
  purgeAt: string | null;
  docsDeleted: boolean;
}

export interface MyVerification {
  badge: BadgeKind | null;
  badgeAt: string | null;
  locationId: string | null;
  business: { kind: VerificationKind; status: 'pending' | 'active' | 'suspended' | 'banned'; badge: BadgeKind | null } | null;
  eligibleKind: VerificationKind;
  requireKyc: boolean;
  purgeDays: number;
  latest: VerificationSummary | null;
  canApply: boolean;
  canDeleteDocs: boolean;
  canUpgradeAlumni: boolean;
}

export interface SubmitBody {
  kind: VerificationKind;
  idType: IdType;
  idPath: string;
  selfiePath: string;
  extraPath: string | null;
  details: string | null;
  consent: true;
}

export interface QueueItem {
  id: string;
  kind: VerificationKind;
  status: VerificationStatus;
  name: string;
  email: string;
  storeName: string | null;
  createdAt: string;
  decidedAt: string | null;
}

export interface ReviewDetail extends QueueItem {
  idType: IdType;
  details: string | null;
  consentAt: string;
  rejectionReason: string | null;
  docsDeleted: boolean;
  purgeAt: string | null;
  phone: string | null;
  business: { storeName: string; username: string; kind: VerificationKind; status: string } | null;
  earlier: number;
  idUrl: string | null;
  selfieUrl: string | null;
  extraUrl: string | null;
}
