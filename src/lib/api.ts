import { env } from './env';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public requestId?: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Options = Omit<RequestInit, 'body'> & {
  body?: unknown;
  /** Supabase access token. Pass it when calling from the server or when you already have it. */
  token?: string | null;
  /** Give up after this many ms so a stalled server never leaves a spinner running forever. Default 30 000. */
  timeoutMs?: number;
};

/** Thin typed wrapper over the Quvex backend. All writes go through here, never straight to Supabase. */
export async function api<T>(path: string, { body, token, headers, timeoutMs = 30_000, ...init }: Options = {}): Promise<T> {
  const timer = AbortSignal.timeout(timeoutMs);
  const signal = init.signal ? AbortSignal.any([init.signal, timer]) : timer;
  const res = await fetch(`${env.apiUrl}${path}`, {
    ...init,
    signal,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }).catch((e: unknown) => {
    // Only our own timeout becomes a friendly error; a caller's abort (e.g. a search typed over) passes through.
    if (timer.aborted && !init.signal?.aborted) throw new ApiError(0, 'TIMEOUT', 'The server took too long to respond. Check your connection and try again.');
    throw e;
  });

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const e = data?.error;
    throw new ApiError(res.status, e?.code ?? 'ERROR', e?.message ?? res.statusText, e?.requestId, e?.details);
  }
  return data as T;
}
