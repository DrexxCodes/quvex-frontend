/*
 * Web push for Quvex. Self-contained on purpose: no Firebase scripts are loaded from a CDN here.
 * The page asks Firebase for the device token (src/features/notifications/push.ts); this worker only has to show what arrives and open the right page.
 *
 * The server sends FCM messages like { notification: { title, body, icon, tag }, data: { link, tag } } and the browser hands them over as a `push` event.
 * `data.link` is a full address: a page of the site or any https address an admin chose.
 */
const ICON = '/icons/icon-192.png';

function readPayload(event) {
  if (!event.data) return {};
  try {
    return event.data.json() || {};
  } catch {
    return { notification: { body: event.data.text() } };
  }
}

self.addEventListener('push', (event) => {
  const p = readPayload(event);
  const n = p.notification || {};
  const d = p.data || {};
  const title = n.title || d.title || 'Quvex';
  const options = {
    body: n.body || d.body || '',
    icon: n.icon || ICON,
    badge: ICON,
    tag: n.tag || d.tag || undefined,
    data: { link: d.link || '/notifications' },
  };
  event.waitUntil(
    (async () => {
      // a chat message for the chat that is open and visible right now is already on screen: no banner on top of it
      if (/^chat-/.test(options.tag || '')) {
        try {
          const target = new URL(options.data.link, self.location.origin);
          const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
          const open = wins.some((w) => w.visibilityState === 'visible' && new URL(w.url).pathname === target.pathname);
          if (open) return undefined;
        } catch {
          /* show it */
        }
      }
      return self.registration.showNotification(title, options);
    })(),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const raw = (event.notification.data && event.notification.data.link) || '/notifications';
  let url;
  try {
    url = new URL(raw, self.location.origin);
  } catch {
    url = new URL('/notifications', self.location.origin);
  }
  // only web addresses; anything else falls back to the notification list
  if (url.protocol !== 'https:' && url.origin !== self.location.origin) url = new URL('/notifications', self.location.origin);

  event.waitUntil(
    (async () => {
      if (url.origin !== self.location.origin) return self.clients.openWindow(url.href); // an outside address always opens its own tab
      const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const w of wins) {
        if (new URL(w.url).origin === self.location.origin && 'focus' in w) {
          await w.focus();
          if ('navigate' in w) return w.navigate(url.href).catch(() => self.clients.openWindow(url.href));
          return undefined;
        }
      }
      return self.clients.openWindow(url.href);
    })(),
  );
});

// Take over from an older worker (one that loaded Firebase scripts) as soon as this one is installed.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
