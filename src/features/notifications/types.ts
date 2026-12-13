export interface Notification {
  id: string;
  kind: string;
  title: string;
  body: string;
  /** An in-app path, or null. */
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface NotificationPage {
  items: Notification[];
  nextCursor: string | null;
  unread: number;
}

export type Group = 'buyers' | 'sellers' | 'staff' | 'all';

/** Who an admin message goes to: one person by email, or a group. */
export type Target = { type: 'user'; email: string } | { type: 'group'; group: Group };

export interface SendInput {
  target: Target;
  title: string;
  body: string;
  link?: string;
  inApp: boolean;
}

export interface SendResult {
  id: string;
  recipients: number;
  pushDevices: number;
  pushSent: number;
  pushError: string | null;
}

export interface Broadcast {
  id: string;
  audience: 'user' | Group;
  targetEmail: string | null;
  title: string;
  body: string;
  link: string | null;
  inApp: boolean;
  recipients: number;
  pushDevices: number;
  pushSent: number;
  pushError: string | null;
  sentByEmail: string | null;
  createdAt: string;
}

export interface PushStatus {
  configured: boolean;
  projectId: string | null;
  firestore: string;
  devices: { total: number; buyers: number; sellers: number; staff: number } | null;
}
