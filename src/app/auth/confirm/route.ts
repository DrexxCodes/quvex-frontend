import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { safeNext } from '@/features/auth/redirect';
import { createClient } from '@/lib/supabase/server';

/**
 * Links the server makes for a person (a password reset an admin sent) land here with `?token_hash=...&type=recovery`.
 * The one-time token is swapped for a session cookie, then the person goes on to `next`. Only recovery links are accepted.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  const next = safeNext(searchParams.get('next'), '/reset-password');

  if (tokenHash && type === 'recovery') {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.verifyOtp({ type: 'recovery', token_hash: tokenHash });
      if (!error) return NextResponse.redirect(new URL(next, origin));
    } catch {
      /* fall through to the error redirect */
    }
  }
  return NextResponse.redirect(new URL('/login?error=link', origin));
}
