/* Web push for Quvex. Firebase settings arrive in the query string of the registration URL (see src/features/notifications/push.ts). */
importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging-compat.js');

const q = new URL(self.location.href).searchParams;
firebase.initializeApp({ apiKey: q.get('apiKey'), projectId: q.get('projectId'), messagingSenderId: q.get('messagingSenderId'), appId: q.get('appId') });
// The backend sends a `notification` payload, so the browser shows it by itself. Instantiating messaging is what wires that up.
firebase.messaging();

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const path = (event.notification.data && (event.notification.data.link || (event.notification.data.FCM_MSG && event.notification.data.FCM_MSG.data && event.notification.data.FCM_MSG.data.link))) || '/notifications';
  const url = new URL(path.startsWith('/') ? path : '/notifications', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      for (const w of wins) if (w.url.startsWith(self.location.origin) && 'focus' in w) { w.navigate(url); return w.focus(); }
      return self.clients.openWindow(url);
    }),
  );
});
