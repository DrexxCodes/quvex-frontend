import { createBrowserClient } from '@supabase/ssr';
import { requireEnv } from '../env';

/** Browser client: sign-in sessions, realtime and signed uploads only. Writes go through the API. */
export function createClient() {
  return createBrowserClient(requireEnv('supabaseUrl'), requireEnv('supabaseAnonKey'));
}
