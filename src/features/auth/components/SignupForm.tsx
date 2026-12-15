'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { cleanRef, validRef } from '@/features/referrals/lib/ref';
import { env } from '@/lib/env';
import { useSupabase } from '../hooks/use-session';
import { friendlyAuthError } from '../messages';
import { isCheckoutNext, safeNext } from '../redirect';
import { fieldErrors, signupSchema } from '../schemas';
import { AuthButton, AuthNotice } from './AuthButton';
import { AuthField } from './AuthField';
import { GoogleButton } from './GoogleButton';

export function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const supabase = useSupabase();
  // a plain signup lands on the account page, where the welcome tour starts; a signup from checkout goes back to checkout
  const next = safeNext(params.get('next'), '/account');
  // ?ref=qvx-xxxxxx on the signup link fills the code in (still editable)
  const [ref, setRef] = useState(() => cleanRef(params.get('ref')));

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const raw = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = signupSchema.safeParse({ ...raw, phone: raw.phone?.trim() || undefined, ref: raw.ref?.trim() || undefined });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    if (!supabase) return setFormError('Sign-up is not configured yet.');

    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { full_name: parsed.data.fullName, phone: parsed.data.phone ?? '', ...(parsed.data.ref ? { ref: parsed.data.ref } : {}) },
        emailRedirectTo: `${env.appUrl}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) {
      setFormError(friendlyAuthError(error.message).text);
      return setBusy(false);
    }
    // With email confirmation on, there is no session yet. With it off, the person is already signed in.
    if (data.session) {
      router.replace(next);
      router.refresh();
    } else {
      router.replace(`/verify-email?email=${encodeURIComponent(parsed.data.email)}&next=${encodeURIComponent(next)}`);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {isCheckoutNext(next) ? <AuthNotice tone="info">Create an account to finish checking out. Your items are saved.</AuthNotice> : null}
      {formError ? <AuthNotice tone="error">{formError}</AuthNotice> : null}
      <AuthField label="Full name" name="fullName" autoComplete="name" placeholder="Ada Okafor" error={errors.fullName} />
      <AuthField label="Email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" error={errors.email} />
      <AuthField label="Phone (optional)" name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="0801 234 5678" error={errors.phone} />
      <AuthField label="Password" name="password" type="password" autoComplete="new-password" placeholder="8+ characters, a letter and a number" error={errors.password} />
      <AuthField label="Referral code (optional)" name="ref" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="qvx-a93c4d" value={ref} onChange={(e) => setRef(e.target.value)} error={errors.ref} />
      <AuthButton loading={busy}>Create account</AuthButton>
      <GoogleButton next={next} refCode={validRef(ref)} />
    </form>
  );
}
