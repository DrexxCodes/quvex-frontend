import type { Notification, NotificationPage } from '../types';

/**
 * The first page of the notification list (20 newest) is kept on this device, so the list shows at once and is then refreshed from the server.
 * Only that first page is kept; pages loaded by scrolling are not. The copy is per person, expires after a day, and is removed on sign-out.
 * Storage can be missing, full or blocked: every call is safe to make and just does nothing then.
 */
const PREFIX = 'qvx:notifications:v1:';
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
export const FIRST_PAGE = 20;

interface Saved {
  at: number;
  items: Notification[];
  nextCursor: string | null;
  unread: number;
}

const store = (): Storage | null => {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
};

export function readFirstPage(userId: string, now = Date.now()): NotificationPage | null {
  try {
    const raw = store()?.getItem(PREFIX + userId);
    if (!raw) return null;
    const s = JSON.parse(raw) as Partial<Saved>;
    if (!Array.isArray(s.items) || typeof s.at !== 'number' || now - s.at > MAX_AGE_MS) return null;
    return { items: s.items.slice(0, FIRST_PAGE), nextCursor: s.nextCursor ?? null, unread: s.unread ?? 0 };
  } catch {
    return null;
  }
}

export function writeFirstPage(userId: string, page: NotificationPage, now = Date.now()): void {
  try {
    const saved: Saved = { at: now, items: page.items.slice(0, FIRST_PAGE), nextCursor: page.nextCursor, unread: page.unread };
    store()?.setItem(PREFIX + userId, JSON.stringify(saved));
  } catch {
    /* full or blocked: the list just loads from the server next time */
  }
}

/** Forget this person's copy (or everyone's, on sign-out). */
export function clearCachedNotifications(userId?: string): void {
  try {
    const s = store();
    if (!s) return;
    if (userId) return s.removeItem(PREFIX + userId);
    for (const k of Object.keys(s)) if (k.startsWith(PREFIX)) s.removeItem(k);
  } catch {
    /* nothing to clear */
  }
}
