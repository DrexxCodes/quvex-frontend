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
  /** Web push (Firebase Cloud Messaging). Leave blank to hide the "turn on alerts" switch. */
  firebase: {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? '',
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? '',
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? '',
    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ?? '',
  },
} as const;

export const isProd = env.appEnv === 'prod';

/** True when web push can be offered. */
export const hasPush = Boolean(env.firebase.apiKey && env.firebase.projectId && env.firebase.messagingSenderId && env.firebase.appId && env.firebase.vapidKey);

/** True when Supabase is configured. Auth-aware code degrades to "signed out" instead of crashing when it is not. */
export const hasSupabase = Boolean(env.supabaseUrl && env.supabaseAnonKey);

export function requireEnv(name: 'supabaseUrl' | 'supabaseAnonKey'): string {
  const value = env[name];
  if (!value) {
    throw new Error(`Missing env for "${name}". Fill NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.${env.appEnv}.`);
  }
  return value;
}
