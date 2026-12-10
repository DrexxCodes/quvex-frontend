'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { LOOKING_AS_KEY } from './constants';
import type { Gender } from './types';

const EVENT = 'quvex:looking-as';
const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('storage', cb); };
};
const read = (): Gender | '' => {
  try { const v = localStorage.getItem(LOOKING_AS_KEY); return v === 'male' || v === 'female' ? v : ''; } catch { return ''; }
};
const noop = () => () => undefined;

/** "I am looking as", remembered on this device. The server render says nothing; the browser fills it in after hydration. */
export function useLookingAs(): { value: Gender | ''; set: (g: Gender | '') => void; hydrated: boolean } {
  const value = useSyncExternalStore(subscribe, read, () => '' as const);
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const set = useCallback((g: Gender | '') => {
    try { if (g) localStorage.setItem(LOOKING_AS_KEY, g); else localStorage.removeItem(LOOKING_AS_KEY); } catch { /* private mode: not remembered */ }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { value, set, hydrated };
}
