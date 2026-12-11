/** qvx- plus 6 lowercase letters or digits, e.g. qvx-a93c4d. Same rule as the backend. */
export const REF_CODE_RE = /^qvx-[a-z0-9]{6}$/;

/** Name of the short-lived cookie that carries a code through a Google sign-in (which cannot carry signup metadata). */
export const REF_COOKIE = 'qvx_ref';
export const REF_COOKIE_SECONDS = 60 * 60 * 24;

/** What a person typed or a link carried, made comparable. */
export const cleanRef = (raw: string | null | undefined): string => (raw ?? '').trim().toLowerCase();

/** A code that is safe to keep, or null. */
export const validRef = (raw: string | null | undefined): string | null => {
  const code = cleanRef(raw);
  return REF_CODE_RE.test(code) ? code : null;
};

/** The link people share: the signup page with the code filled in. */
export const referralLink = (origin: string, code: string): string => `${origin.replace(/\/$/, '')}/signup?ref=${encodeURIComponent(code)}`;

export function saveRefCookie(code: string | null) {
  if (typeof document === 'undefined') return;
  document.cookie = code
    ? `${REF_COOKIE}=${encodeURIComponent(code)}; path=/; max-age=${REF_COOKIE_SECONDS}; samesite=lax`
    : `${REF_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

/** Short weekday for a YYYY-MM-DD day (Mon, Tue...). Day strings are plain calendar days, so UTC maths cannot shift them. */
export const weekdayOf = (day: string): string => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' });
