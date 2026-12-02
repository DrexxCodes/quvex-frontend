'use client';

import { useEffect, useState } from 'react';
import { authApi } from '../api';

export type UsernameState = { status: 'idle' } | { status: 'checking' } | { status: 'ok' } | { status: 'bad'; reason: string };

const FORMAT = /^[a-z0-9_]{3,30}$/;

/** Debounced live availability check. Format errors are answered locally without hitting the API. */
export function useUsernameCheck(raw: string): UsernameState {
  const username = raw.trim().toLowerCase().replace(/^@/, '');
  const [result, setResult] = useState<{ for: string; state: UsernameState } | null>(null);

  useEffect(() => {
    if (!username || !FORMAT.test(username)) return;
    const controller = new AbortController();
    const t = setTimeout(() => {
      authApi
        .usernameAvailable(username, controller.signal)
        .then((r) => setResult({ for: username, state: r.available ? { status: 'ok' } : { status: 'bad', reason: r.reason ?? 'Not available' } }))
        .catch((e: Error) => {
          if (e.name !== 'AbortError') setResult({ for: username, state: { status: 'idle' } });
        });
    }, 350);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [username]);

  if (!username) return { status: 'idle' };
  if (!FORMAT.test(username)) return { status: 'bad', reason: 'Use 3 to 30 letters, numbers or underscores' };
  return result?.for === username ? result.state : { status: 'checking' };
}
