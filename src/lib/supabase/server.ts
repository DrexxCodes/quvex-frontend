import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { requireEnv } from '../env';

/** Server client for Server Components, route handlers and server actions. Reads the session cookie. */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(requireEnv('supabaseUrl'), requireEnv('supabaseAnonKey'), {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}
