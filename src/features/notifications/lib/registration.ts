/**
 * The app re-registers this device on every start so the server keeps the right role and "last seen" time. To save the server (and Firestore) work,
 * the call is skipped when the same token was registered for the same person less than 12 hours ago. A new token, a different person, or an
 * older record always registers. Storage can be missing or blocked: then it just registers every time.
 */
const KEY = 'qvx:push:registered:v1';
const EVERY_MS = 12 * 60 * 60 * 1000;

interface Saved {
  userId: string;
  tail: string;
  at: number;
}

const store = (): Storage | null => {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
};

const tailOf = (token: string) => token.slice(-24);

export function shouldRegister(userId: string, token: string, now = Date.now()): boolean {
  try {
    const raw = store()?.getItem(KEY);
    if (!raw) return true;
    const s = JSON.parse(raw) as Partial<Saved>;
    return !(s.userId === userId && s.tail === tailOf(token) && typeof s.at === 'number' && now - s.at < EVERY_MS);
  } catch {
    return true;
  }
}

export function markRegistered(userId: string, token: string, now = Date.now()): void {
  try {
    store()?.setItem(KEY, JSON.stringify({ userId, tail: tailOf(token), at: now } satisfies Saved));
  } catch {
    /* blocked or full: registering every time is fine */
  }
}

export function forgetRegistration(): void {
  try {
    store()?.removeItem(KEY);
  } catch {
    /* nothing to forget */
  }
}
