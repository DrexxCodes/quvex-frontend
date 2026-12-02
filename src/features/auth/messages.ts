/** Turns Supabase auth errors into something a buyer can act on. Never leaks whether an email exists. */
export function friendlyAuthError(message: string): { text: string; code: 'unconfirmed' | 'other' } {
  const m = message.toLowerCase();
  if (m.includes('email not confirmed')) return { text: 'Please confirm your email first. We can send the link again.', code: 'unconfirmed' };
  if (m.includes('invalid login')) return { text: 'That email and password do not match.', code: 'other' };
  if (m.includes('rate limit') || m.includes('too many')) return { text: 'Too many attempts. Wait a minute and try again.', code: 'other' };
  if (m.includes('password') && m.includes('weak')) return { text: 'Choose a stronger password.', code: 'other' };
  if (m.includes('fetch') || m.includes('network')) return { text: 'Network problem. Check your connection and try again.', code: 'other' };
  return { text: 'Something went wrong. Please try again.', code: 'other' };
}
