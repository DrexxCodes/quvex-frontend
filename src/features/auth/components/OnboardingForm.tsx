'use client';

import { Check, ImagePlus, Loader2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Avatar } from '@/components/avatars';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { ApiError } from '@/lib/api';
import { compressImage } from '@/lib/image';
import { queueTour } from '@/features/tour';
import { authApi } from '../api';
import { BUSINESS_KINDS } from '../constants';
import { useSession, useSupabase } from '../hooks/use-session';
import { useUsernameCheck } from '../hooks/use-username-check';
import { fieldErrors, onboardSchema } from '../schemas';
import type { BusinessKind } from '../types';

export function OnboardingForm() {
  const router = useRouter();
  const supabase = useSupabase();
  const { session } = useSession();
  const fileRef = useRef<HTMLInputElement>(null);

  const [username, setUsername] = useState('');
  const [kind, setKind] = useState<BusinessKind>('merchant');
  const [bio, setBio] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoBusy, setLogoBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const check = useUsernameCheck(username);

  async function onLogo(file: File | undefined) {
    if (!file || !supabase || !session) return;
    setFormError(null);
    setLogoBusy(true);
    try {
      const blob = await compressImage(file, { maxSize: 512 });
      const ext = blob.type === 'image/webp' ? 'webp' : (file.type.split('/')[1] ?? 'jpg');
      const path = `${session.user.id}/logo-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('business-media').upload(path, blob, { contentType: blob.type, upsert: false });
      if (error) throw error;
      setLogoUrl(supabase.storage.from('business-media').getPublicUrl(path).data.publicUrl);
    } catch {
      setFormError('Could not upload that logo. Use a JPG, PNG or WebP under 5 MB.');
    } finally {
      setLogoBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const raw = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = onboardSchema.safeParse({ ...raw, kind, bio: bio || undefined, whatsapp: raw.whatsapp?.trim() || undefined });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    if (check.status === 'bad') return setErrors({ username: check.reason });
    setErrors({});
    if (!session) return setFormError('Your session expired. Sign in again.');

    setBusy(true);
    try {
      await authApi.onboardSeller(session.access_token, { ...parsed.data, ...(logoUrl ? { logoUrl } : {}) });
      queueTour(session.user.id, 'store'); // the dashboard walks them around once, on arrival
      router.replace('/dashboard');
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setErrors(err.message.includes('username') ? { username: err.message } : {});
        if (!err.message.includes('username')) router.replace('/dashboard');
      } else {
        setFormError(err instanceof ApiError && err.status === 400 ? 'Some details look wrong. Check the form and try again.' : 'Could not create your store. Try again.');
      }
      setBusy(false);
    }
  }

  const usernameHint =
    check.status === 'checking' ? (
      <span className="inline-flex items-center gap-1.5">
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> Checking...
      </span>
    ) : check.status === 'ok' ? (
      <span className="inline-flex items-center gap-1.5 text-success">
        <Check className="size-4" aria-hidden="true" /> Available. Your store will live at quvex/seller/@{username.replace(/^@/, '').toLowerCase()}
      </span>
    ) : (
      'Letters, numbers and underscores. This is your public store link.'
    );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {formError ? (
        <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}

      <div className="flex items-center gap-4">
        {logoUrl ? <Avatar seed="logo" src={logoUrl} size={72} /> : <Avatar seed={username || 'new-store'} kind="seller" size={72} />}
        <div className="space-y-1">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id="logo" onChange={(e) => onLogo(e.target.files?.[0])} />
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" loading={logoBusy} onClick={() => fileRef.current?.click()}>
              <ImagePlus className="size-4" aria-hidden="true" /> {logoUrl ? 'Change logo' : 'Add logo'}
            </Button>
            {logoUrl ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => setLogoUrl(null)} aria-label="Remove logo">
                <X className="size-4" aria-hidden="true" />
              </Button>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">If you don&apos;t have a logo, we&apos;ll generate one for you.</p>
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">I am a</legend>
        <div className="flex flex-wrap gap-2">
          {BUSINESS_KINDS.map((k) => (
            <Chip key={k.value} selected={kind === k.value} onClick={() => setKind(k.value)}>
              {k.label}
            </Chip>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">{BUSINESS_KINDS.find((k) => k.value === kind)?.hint}</p>
      </fieldset>

      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Store name" error={errors.storeName}>
          {({ id, describedBy, invalid }) => <Input id={id} name="storeName" autoComplete="organization" placeholder="Ada's Gadgets" aria-describedby={describedBy} aria-invalid={invalid || undefined} />}
        </Field>

        <Field label="Store username" hint={usernameHint} error={errors.username ?? (check.status === 'bad' && username ? check.reason : undefined)}>
          {({ id, describedBy, invalid }) => (
            <div className="relative">
              <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                @
              </span>
              <Input
                id={id}
                name="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="pl-9"
                placeholder="adas_gadgets"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-describedby={describedBy}
                aria-invalid={invalid || undefined}
              />
            </div>
          )}
        </Field>
      </div>

      <Field label="Bio (optional)" hint={`${bio.length}/500`}>
        {({ id, describedBy }) => <Textarea id={id} value={bio} maxLength={500} onChange={(e) => setBio(e.target.value)} placeholder="What do you sell?" aria-describedby={describedBy} />}
      </Field>

      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Contact phone" error={errors.contactPhone}>
          {({ id, describedBy, invalid }) => <Input id={id} name="contactPhone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0801 234 5678" aria-describedby={describedBy} aria-invalid={invalid || undefined} />}
        </Field>
        <Field label="WhatsApp (optional)" error={errors.whatsapp}>
          {({ id, describedBy, invalid }) => <Input id={id} name="whatsapp" type="tel" inputMode="tel" placeholder="Same as phone if blank" aria-describedby={describedBy} aria-invalid={invalid || undefined} />}
        </Field>
      </div>

      <p className="text-sm text-muted-foreground">
        Payout bank details are added later from your wallet, when you make your first withdrawal. Your store stays <strong>pending</strong> until an admin approves it.
      </p>

      <Button type="submit" size="lg" className="w-full" loading={busy} disabled={logoBusy}>
        Create my store
      </Button>
    </form>
  );
}
