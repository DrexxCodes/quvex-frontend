export type BusinessStatus = 'pending' | 'active' | 'suspended' | 'banned';
export type TargetType = 'roommate_post' | 'lodge' | 'product' | 'seller' | 'chat_user' | 'chat_room';

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export interface AdminBusiness {
  id: string;
  storeName: string;
  username: string;
  kind: string;
  status: BusinessStatus;
  badge: string | null;
  ownerEmail: string | null;
  ownerName: string | null;
  statusReason: string | null;
  suspendedUntil: string | null;
  blockPublishing: boolean;
  statusChangedAt: string | null;
  openReports: number;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface ReportRow {
  id: string;
  targetType: TargetType;
  targetId: string;
  targetLabel: string | null;
  targetStatus: string | null;
  ownerLabel: string | null;
  reason: string;
  details: string | null;
  reporterEmail: string | null;
  status: 'open' | 'dismissed' | 'actioned';
  handledNote: string | null;
  handledAt: string | null;
  openOnTarget: number;
  createdAt: string;
}

export type SuspendInput = { reason: string; durationDays?: number; blockPublishing: boolean };
