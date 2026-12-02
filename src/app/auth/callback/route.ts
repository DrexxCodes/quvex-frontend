import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { safeNext } from '@/features/auth/redirect';
import { createClient } from '@/lib/supabase/server';

/** Email confirmation and password-recovery links land here with `?code=`. We swap it for a session cookie. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const next = safeNext(searchParams.get('next'));

  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(next, origin));
    } catch {
      /* fall through to the error redirect */
    }
  }
  return NextResponse.redirect(new URL('/login?error=link', origin));
}
