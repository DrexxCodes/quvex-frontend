/**
 * Public env. Each NEXT_PUBLIC_* must be referenced literally so Next can inline it at build time.
 * Missing values do not crash the app; code that needs one calls `requireEnv`.
 */
export const env = {
  appEnv: process.env.NEXT_PUBLIC_APP_ENV === 'prod' ? ('prod' as const) : ('local' as const),
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000',
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  /** Show "Continue with Google". Turn the Google provider on in Supabase Auth first. */
  googleAuth: process.env.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH === 'true',
} as const;

export const isProd = env.appEnv === 'prod';

/** True when Supabase is configured. Auth-aware code degrades to "signed out" instead of crashing when it is not. */
export const hasSupabase = Boolean(env.supabaseUrl && env.supabaseAnonKey);

export function requireEnv(name: 'supabaseUrl' | 'supabaseAnonKey'): string {
  const value = env[name];
  if (!value) {
    throw new Error(`Missing env for "${name}". Fill NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.${env.appEnv}.`);
  }
  return value;
}
