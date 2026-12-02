'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useSession, useSupabase } from '../hooks/use-session';
import { friendlyAuthError } from '../messages';
import { fieldErrors, resetSchema } from '../schemas';
import { AuthButton, AuthNotice } from './AuthButton';
import { AuthField } from './AuthField';

export function ResetForm() {
  const router = useRouter();
  const supabase = useSupabase();
  const { session, ready } = useSession();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const parsed = resetSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    if (!supabase) return setFormError('Password reset is not configured yet.');

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) {
      setFormError(friendlyAuthError(error.message).text);
      return setBusy(false);
    }
    await supabase.auth.signOut(); // force a fresh sign-in with the new password
    router.replace('/login?reset=1');
  }

  if (ready && !session) {
    return <AuthNotice tone="error">This reset link has expired or was already used. Request a new one from the sign-in page.</AuthNotice>;
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {formError ? <AuthNotice tone="error">{formError}</AuthNotice> : null}
      <AuthField label="New password" name="password" type="password" autoComplete="new-password" placeholder="8+ characters, a letter and a number" error={errors.password} />
      <AuthField label="Confirm password" name="confirm" type="password" autoComplete="new-password" placeholder="Type it again" error={errors.confirm} />
      <AuthButton loading={busy}>Update password</AuthButton>
    </form>
  );
}
