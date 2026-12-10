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
