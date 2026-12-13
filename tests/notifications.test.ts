/** Notifications: the saved first page, the link picker, and the push service worker (run in a sandbox with a fake browser). */
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { clearCachedNotifications, FIRST_PAGE, readFirstPage, writeFirstPage } from '@/features/notifications/lib/cache';
import { APP_PAGES, buildLink } from '@/features/notifications/lib/pages';
import type { Notification } from '@/features/notifications/types';

class MemoryStorage {
  private m = new Map<string, string>();
  getItem = (k: string) => this.m.get(k) ?? null;
  setItem = (k: string, v: string) => void this.m.set(k, v);
  removeItem = (k: string) => void this.m.delete(k);
  keys = () => [...this.m.keys()];
}
const withStorage = (fn: (s: MemoryStorage) => void) => {
  const s = new MemoryStorage();
  // Object.keys(localStorage) is how the cache finds its keys, so expose them as own properties too
  const proxy = new Proxy(s, { ownKeys: () => s.keys(), getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) });
  (globalThis as { localStorage?: unknown }).localStorage = proxy;
  try { fn(s); } finally { delete (globalThis as { localStorage?: unknown }).localStorage; }
};
const n = (i: number, read = false): Notification => ({ id: `id-${i}`, kind: 'x', title: `T${i}`, body: 'b', link: null, read, createdAt: '2026-12-11T10:00:00.000Z' });

describe('saved first page', () => {
  it('keeps only the 20 newest, per person', () => withStorage(() => {
    writeFirstPage('u1', { items: Array.from({ length: 35 }, (_, i) => n(i)), nextCursor: 'c', unread: 7 });
    const got = readFirstPage('u1')!;
    expect(got.items).toHaveLength(FIRST_PAGE);
    expect(got).toMatchObject({ nextCursor: 'c', unread: 7 });
    expect(readFirstPage('u2')).toBeNull();
  }));
  it('expires after a day', () => withStorage(() => {
    writeFirstPage('u1', { items: [n(1)], nextCursor: null, unread: 0 }, 1_000);
    expect(readFirstPage('u1', 1_000 + 23 * 3600_000)).not.toBeNull();
    expect(readFirstPage('u1', 1_000 + 25 * 3600_000)).toBeNull();
  }));
  it('is removed for one person or for everyone on sign-out', () => withStorage(() => {
    writeFirstPage('u1', { items: [n(1)], nextCursor: null, unread: 0 });
    writeFirstPage('u2', { items: [n(2)], nextCursor: null, unread: 0 });
    clearCachedNotifications('u1');
    expect(readFirstPage('u1')).toBeNull();
    expect(readFirstPage('u2')).not.toBeNull();
    clearCachedNotifications();
    expect(readFirstPage('u2')).toBeNull();
  }));
  it('survives missing or broken storage', () => {
    expect(readFirstPage('u1')).toBeNull();
    expect(() => writeFirstPage('u1', { items: [], nextCursor: null, unread: 0 })).not.toThrow();
    expect(() => clearCachedNotifications()).not.toThrow();
    (globalThis as { localStorage?: unknown }).localStorage = { getItem: () => '{not json', setItem: () => { throw new Error('full'); }, removeItem: () => undefined };
    try {
      expect(readFirstPage('u1')).toBeNull();
      expect(() => writeFirstPage('u1', { items: [], nextCursor: null, unread: 0 })).not.toThrow();
    } finally { delete (globalThis as { localStorage?: unknown }).localStorage; }
  });
});

describe('link picker', () => {
  it('builds no link, a page, or an https address', () => {
    expect(buildLink('none', '/', '')).toEqual({});
    expect(buildLink('page', '/orders', '')).toEqual({ link: '/orders' });
    expect(buildLink('url', '/', ' https://example.com/offer ')).toEqual({ link: 'https://example.com/offer' });
  });
  it('refuses anything that is not a full https address', () => {
    for (const bad of ['', 'example.com', 'http://example.com', 'javascript:alert(1)', 'https://user:pw@example.com', 'https://localhost']) expect(buildLink('url', '/', bad).error, bad).toBeTruthy();
    expect(buildLink('page', '', '').error).toBeTruthy();
  });
  it('lists only paths that start with a slash and are unique', () => {
    const paths = APP_PAGES.flatMap((g) => g.pages.map((p) => p.path));
    expect(paths.every((p) => p.startsWith('/') && !p.startsWith('//'))).toBe(true);
    expect(new Set(paths).size).toBe(paths.length);
  });
});

// ------------------------------------------------------------------------------------------- the service worker
function loadWorker(windows: Array<{ url: string; focus: () => Promise<void>; navigate?: (u: string) => Promise<void> }> = []) {
  const handlers: Record<string, (e: unknown) => void> = {};
  const shown: Array<{ title: string; options: Record<string, unknown> }> = [];
  const opened: string[] = [];
  const self = {
    location: { origin: 'https://quvex.app', href: 'https://quvex.app/firebase-messaging-sw.js' },
    addEventListener: (type: string, fn: (e: unknown) => void) => { handlers[type] = fn; },
    registration: { showNotification: async (title: string, options: Record<string, unknown>) => void shown.push({ title, options }) },
    clients: { matchAll: async () => windows, openWindow: async (u: string) => void opened.push(u), claim: async () => undefined },
    skipWaiting: () => undefined,
  };
  const ctx = createContext({ self, URL, console });
  runInContext(readFileSync('public/firebase-messaging-sw.js', 'utf8'), ctx);
  const fire = async (type: string, event: Record<string, unknown>) => {
    let pending: Promise<unknown> = Promise.resolve();
    handlers[type]!({ ...event, waitUntil: (p: Promise<unknown>) => { pending = p; } });
    await pending;
  };
  return { fire, shown, opened };
}
const pushOf = (payload: unknown) => ({ data: { json: () => payload, text: () => String(payload) } });

describe('push service worker', () => {
  it('shows what the server sent, with the icon, tag and link', async () => {
    const w = loadWorker();
    await w.fire('push', pushOf({ notification: { title: 'Order shipped', body: 'On its way', tag: 'order_shipped' }, data: { link: 'https://quvex.app/orders/1' } }));
    expect(w.shown).toHaveLength(1);
    expect(w.shown[0]).toMatchObject({ title: 'Order shipped', options: { body: 'On its way', tag: 'order_shipped', icon: '/icons/icon-192.png', data: { link: 'https://quvex.app/orders/1' } } });
  });
  it('still shows something for a bare or data-only message', async () => {
    const w = loadWorker();
    await w.fire('push', { data: { json: () => { throw new Error('not json'); }, text: () => 'plain text' } });
    await w.fire('push', pushOf({ data: { title: 'Hi', body: 'There' } }));
    await w.fire('push', {});
    expect(w.shown.map((s) => s.title)).toEqual(['Quvex', 'Hi', 'Quvex']);
    expect(w.shown[0]!.options.body).toBe('plain text');
    expect((w.shown[2]!.options.data as { link: string }).link).toBe('/notifications');
  });
  it('focuses an open tab of the site and sends it to the link', async () => {
    const calls: string[] = [];
    const w = loadWorker([{ url: 'https://quvex.app/cart', focus: async () => void calls.push('focus'), navigate: async (u) => void calls.push(`go ${u}`) }]);
    let closed = false;
    await w.fire('notificationclick', { notification: { close: () => { closed = true; }, data: { link: 'https://quvex.app/orders/1' } } });
    expect(closed).toBe(true);
    expect(calls).toEqual(['focus', 'go https://quvex.app/orders/1']);
    expect(w.opened).toEqual([]);
  });
  it('opens a new tab when none is open, and a path is read against the site', async () => {
    const w = loadWorker();
    await w.fire('notificationclick', { notification: { close: () => undefined, data: { link: '/dashboard/wallet' } } });
    expect(w.opened).toEqual(['https://quvex.app/dashboard/wallet']);
  });
  it('opens an outside address in its own tab, even with a site tab open', async () => {
    const w = loadWorker([{ url: 'https://quvex.app/', focus: async () => undefined }]);
    await w.fire('notificationclick', { notification: { close: () => undefined, data: { link: 'https://example.com/offer' } } });
    expect(w.opened).toEqual(['https://example.com/offer']);
  });
  it('never follows a link that is not https; it opens the notification list instead', async () => {
    const w = loadWorker();
    await w.fire('notificationclick', { notification: { close: () => undefined, data: { link: 'javascript:alert(1)' } } });
    await w.fire('notificationclick', { notification: { close: () => undefined, data: { link: 'http://evil.example/x' } } });
    await w.fire('notificationclick', { notification: { close: () => undefined } });
    expect(w.opened).toEqual(['https://quvex.app/notifications', 'https://quvex.app/notifications', 'https://quvex.app/notifications']);
  });
});

// ------------------------------------------------------------------------------------------- registering a device
import { markRegistered, shouldRegister } from '@/features/notifications/lib/registration';
import { deviceLabel, isMobileDevice } from '@/features/users/lib/device-label';

describe('registering a device', () => {
  it('registers on a new token, a new person or after 12 hours, and skips the same token in between', () => withStorage(() => {
    const tok = 'x'.repeat(40);
    expect(shouldRegister('u1', tok, 1_000)).toBe(true);
    markRegistered('u1', tok, 1_000);
    expect(shouldRegister('u1', tok, 1_000 + 3_600_000)).toBe(false);
    expect(shouldRegister('u1', 'y'.repeat(40), 1_000 + 3_600_000)).toBe(true);
    expect(shouldRegister('u2', tok, 1_000 + 3_600_000)).toBe(true);
    expect(shouldRegister('u1', tok, 1_000 + 13 * 3_600_000)).toBe(true);
  }));
  it('registers every time when storage is unavailable', () => {
    expect(shouldRegister('u1', 'z'.repeat(40))).toBe(true);
    expect(() => markRegistered('u1', 'z'.repeat(40))).not.toThrow();
  });
});

describe('device label', () => {
  it('names the browser and system', () => {
    expect(deviceLabel('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36')).toBe('Chrome on Android');
    expect(deviceLabel('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605 Version/17.5 Mobile/15E148 Safari/604.1')).toBe('Safari on iOS');
    expect(deviceLabel('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36 Edg/131.0')).toBe('Edge on Windows');
    expect(deviceLabel('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7; rv:133.0) Gecko/20100101 Firefox/133.0')).toBe('Firefox on macOS');
    expect(deviceLabel(null)).toBe('Unknown device');
    expect(isMobileDevice('Mozilla/5.0 (Linux; Android 14) Mobile')).toBe(true);
    expect(isMobileDevice('Mozilla/5.0 (Windows NT 10.0)')).toBe(false);
  });
});
