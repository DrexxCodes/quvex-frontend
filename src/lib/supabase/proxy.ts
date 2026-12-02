import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { env, hasSupabase } from '../env';

export interface ProxySession {
  response: NextResponse;
  supabase: SupabaseClient | null;
  userId: string | null;
}

/**
 * Refreshes the Supabase session cookie on the way through and tells the caller who is signed in.
 * `getClaims` verifies the JWT signature, so a forged cookie is never trusted.
 * Without Supabase env it returns a signed-out session instead of crashing every page.
 */
export async function readSession(request: NextRequest): Promise<ProxySession> {
  let response = NextResponse.next({ request });
  if (!hasSupabase) return { response, supabase: null, userId: null };

  const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  try {
    const { data } = await supabase.auth.getClaims();
    return { response, supabase, userId: data?.claims?.sub ?? null };
  } catch {
    return { response, supabase, userId: null };
  }
}

