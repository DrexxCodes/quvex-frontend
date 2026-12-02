'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { env } from '@/lib/env';
import { useSupabase } from '../hooks/use-session';
import { fieldErrors, forgotSchema } from '../schemas';
import { AuthButton, AuthNotice } from './AuthButton';
import { AuthField } from './AuthField';

export function ForgotForm() {
  const supabase = useSupabase();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFailed(false);
    const parsed = forgotSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    if (!supabase) return setFailed(true);

    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${env.appUrl}/auth/callback?next=${encodeURIComponent('/reset-password')}`,
    });
    setBusy(false);
    // Same message whether or not the email has an account, so this cannot be used to probe for accounts.
    if (error && !error.message.toLowerCase().includes('not found')) return setFailed(true);
    setSent(true);
  }

  if (sent) return <AuthNotice tone="success">If that email has an account, a reset link is on its way. It expires in one hour.</AuthNotice>;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {failed ? <AuthNotice tone="error">We could not send the link. Wait a minute and try again.</AuthNotice> : null}
      <AuthField label="Email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" error={errors.email} />
      <AuthButton loading={busy}>Send reset link</AuthButton>
    </form>
  );
}
