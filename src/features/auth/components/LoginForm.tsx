'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { HOME_FOR_ROLE } from '../constants';
import { useSupabase } from '../hooks/use-session';
import { friendlyAuthError } from '../messages';
import { isCheckoutNext, safeNext } from '../redirect';
import { fieldErrors, loginSchema } from '../schemas';
import type { Role } from '../types';
import { AuthButton, AuthNotice } from './AuthButton';
import { AuthField } from './AuthField';
import { GoogleButton } from './GoogleButton';

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const supabase = useSupabase();
  const next = params.get('next');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<{ text: string; unconfirmed: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const parsed = loginSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    if (!supabase) return setFormError({ text: 'Sign-in is not configured yet.', unconfirmed: false });

    setBusy(true);
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error || !data.user) {
      const f = friendlyAuthError(error?.message ?? '');
      setEmail(parsed.data.email);
      setFormError({ text: f.text, unconfirmed: f.code === 'unconfirmed' });
      return setBusy(false);
    }

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle();
    const role = (profile?.role as Role | undefined) ?? 'user';
    router.replace(safeNext(next, HOME_FOR_ROLE[role]));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {isCheckoutNext(next) ? <AuthNotice tone="info">Sign in to finish checking out. Your items are saved.</AuthNotice> : null}
      {params.get('error') === 'link' ? <AuthNotice tone="error">That link has expired or was already used. Sign in, or request a new one.</AuthNotice> : null}
      {params.get('reset') ? <AuthNotice tone="success">Password updated. Sign in with your new password.</AuthNotice> : null}
      {formError ? (
        <AuthNotice tone="error">
          {formError.text}{' '}
          {formError.unconfirmed ? (
            <Link href={`/verify-email?email=${encodeURIComponent(email)}`} className="font-semibold underline">
              Resend link
            </Link>
          ) : null}
        </AuthNotice>
      ) : null}
      <AuthField label="Email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" error={errors.email} />
      <AuthField label="Password" name="password" type="password" autoComplete="current-password" placeholder="Your password" error={errors.password} />
      <div className="text-right">
        <Link href="/forgot-password" className="tap inline-flex items-center text-sm font-medium text-emerald-200 hover:text-white">
          Forgot password?
        </Link>
      </div>
      <AuthButton loading={busy}>Sign in</AuthButton>
      <GoogleButton next={safeNext(next, '/')} />
    </form>
  );
}
