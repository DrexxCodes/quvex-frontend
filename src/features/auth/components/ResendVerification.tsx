'use client';

import { useState } from 'react';
import { env } from '@/lib/env';
import { useSupabase } from '../hooks/use-session';
import { safeNext } from '../redirect';
import { AuthNotice } from './AuthButton';

/** `next` is where the confirmation link should lead (the checkout, say), so a resend does not lose it. */
export function ResendVerification({ email, next = null }: { email: string; next?: string | null }) {
  const supabase = useSupabase();
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle');

  async function resend() {
    if (!supabase || !email) return setState('error');
    setState('busy');
    const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: `${env.appUrl}/auth/callback?next=${encodeURIComponent(safeNext(next))}` } });
    setState(error ? 'error' : 'sent');
  }

  return (
    <div className="space-y-3">
      {state === 'sent' ? <AuthNotice tone="success">Sent again. Check your inbox and spam folder.</AuthNotice> : null}
      {state === 'error' ? <AuthNotice tone="error">Could not resend right now. Wait a minute and try again.</AuthNotice> : null}
      <button
        type="button"
        onClick={resend}
        disabled={state === 'busy' || !email}
        className="tap inline-flex h-13 w-full items-center justify-center rounded-full border border-white/40 bg-white/10 px-6 text-base font-semibold text-white transition-colors hover:bg-white/20 disabled:opacity-60"
      >
        {state === 'busy' ? 'Sending...' : 'Resend the email'}
      </button>
    </div>
  );
}
