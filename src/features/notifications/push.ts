import { env, hasPush } from '@/lib/env';

export type PushState = 'unsupported' | 'denied' | 'off' | 'on';

export const pushSupported = () => hasPush && typeof window !== 'undefined' && 'serviceWorker' in navigator && 'Notification' in window && 'PushManager' in window;

/** The worker reads its Firebase settings from the query string, so no secret-looking config is baked into a static file. */
function workerUrl() {
  const f = env.firebase;
  return `/firebase-messaging-sw.js?${new URLSearchParams({ apiKey: f.apiKey, projectId: f.projectId, messagingSenderId: f.messagingSenderId, appId: f.appId })}`;
}

async function messaging() {
  const [{ initializeApp, getApps, getApp }, { getMessaging }] = await Promise.all([import('firebase/app'), import('firebase/messaging')]);
  const f = env.firebase;
  const app = getApps().length ? getApp() : initializeApp({ apiKey: f.apiKey, projectId: f.projectId, messagingSenderId: f.messagingSenderId, appId: f.appId });
  return getMessaging(app);
}

/** Asks the browser for permission and returns this device's push token (null if refused). */
export async function enablePush(): Promise<string | null> {
  if (!pushSupported()) return null;
  if ((await Notification.requestPermission()) !== 'granted') return null;
  const reg = await navigator.serviceWorker.register(workerUrl());
  const { getToken } = await import('firebase/messaging');
  return getToken(await messaging(), { vapidKey: env.firebase.vapidKey, serviceWorkerRegistration: reg });
}

/** The token if this browser already has permission, without prompting (used to keep the registration fresh and to remove it on sign-out). */
export async function currentPushToken(): Promise<string | null> {
  if (!pushSupported() || Notification.permission !== 'granted') return null;
  try {
    const reg = await navigator.serviceWorker.register(workerUrl());
    const { getToken } = await import('firebase/messaging');
    return await getToken(await messaging(), { vapidKey: env.firebase.vapidKey, serviceWorkerRegistration: reg });
  } catch {
    return null;
  }
}

export async function disablePush(): Promise<string | null> {
  const token = await currentPushToken();
  if (!token) return null;
  const { deleteToken } = await import('firebase/messaging');
  await deleteToken(await messaging()).catch(() => undefined);
  return token;
}
