'use client';

import { useState } from 'react';
import { saveRefCookie } from '@/features/referrals/lib/ref';
import { env } from '@/lib/env';
import { useSupabase } from '../hooks/use-session';
import { OrDivider } from './AuthButton';

const GoogleMark = () => (
  <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
    <path fill="#4285F4" d="M23 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.17a5.28 5.28 0 0 1-2.29 3.47v2.88h3.7C21.74 18.8 23 15.8 23 12.27Z" />
    <path fill="#34A853" d="M12 23.5c3.1 0 5.7-1.03 7.58-2.79l-3.7-2.88c-1.03.69-2.34 1.1-3.88 1.1-2.98 0-5.5-2.01-6.4-4.72H1.78v2.97A11.5 11.5 0 0 0 12 23.5Z" />
    <path fill="#FBBC05" d="M5.6 14.21a6.9 6.9 0 0 1 0-4.42V6.82H1.78a11.5 11.5 0 0 0 0 10.36l3.82-2.97Z" />
    <path fill="#EA4335" d="M12 5.07c1.69 0 3.2.58 4.39 1.72l3.29-3.29C17.7 1.65 15.1.5 12 .5A11.5 11.5 0 0 0 1.78 6.82L5.6 9.79c.9-2.71 3.42-4.72 6.4-4.72Z" />
  </svg>
);

/** "Or continue with Google" under the form. Renders nothing unless NEXT_PUBLIC_ENABLE_GOOGLE_AUTH=true. */
export function GoogleButton({ next, refCode = null }: { next: string; /** A valid referral code to carry through the sign-in (Google cannot carry signup metadata). */ refCode?: string | null }) {
  const supabase = useSupabase();
  const [busy, setBusy] = useState(false);
  if (!env.googleAuth || !supabase) return null;

  async function go() {
    setBusy(true);
    saveRefCookie(refCode); // the callback claims it once the session exists; a clear removes a stale one
    const { error } = await supabase!.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${env.appUrl}/auth/callback?next=${encodeURIComponent(next)}` } });
    if (error) setBusy(false);
  }

  return (
    <div className="space-y-4 pt-2">
      <OrDivider>Or continue with</OrDivider>
      <button
        type="button"
        onClick={go}
        disabled={busy}
        className="tap inline-flex h-13 w-full items-center justify-center gap-3 rounded-full border border-white/30 bg-white/90 px-6 text-base font-semibold text-slate-900 transition-colors hover:bg-white disabled:opacity-60"
      >
        <GoogleMark />
        Google
      </button>
    </div>
  );
}
