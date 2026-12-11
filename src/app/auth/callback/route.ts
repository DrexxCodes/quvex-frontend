import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { safeNext } from '@/features/auth/redirect';
import { REF_COOKIE, validRef } from '@/features/referrals/lib/ref';
import { api } from '@/lib/api';
import { createClient } from '@/lib/supabase/server';

/** Email confirmation and password-recovery links land here with `?code=`. We swap it for a session cookie. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const next = safeNext(searchParams.get('next'));

  if (code) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const res = NextResponse.redirect(new URL(next, origin));
        // A referral code carried through a Google sign-in: attach it now. The server only accepts it for a brand-new account, and never fails the sign-in.
        const ref = validRef(request.cookies.get(REF_COOKIE)?.value ? decodeURIComponent(request.cookies.get(REF_COOKIE)!.value) : null);
        if (ref && data.session?.access_token) await api('/referrals/claim', { method: 'POST', token: data.session.access_token, body: { code: ref } }).catch(() => undefined);
        if (request.cookies.has(REF_COOKIE)) res.cookies.set(REF_COOKIE, '', { path: '/', maxAge: 0 });
        return res;
      }
    } catch {
      /* fall through to the error redirect */
    }
  }
  return NextResponse.redirect(new URL('/login?error=link', origin));
}
