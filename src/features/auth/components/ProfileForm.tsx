'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { authApi } from '../api';
import { useSession } from '../hooks/use-session';

export function ProfileForm({ fullName, phone }: { fullName: string | null; phone: string | null }) {
  const router = useRouter();
  const { session } = useSession();
  const [state, setState] = useState<'idle' | 'busy' | 'saved' | 'error'>('idle');
  const [errors, setErrors] = useState<{ fullName?: string; phone?: string }>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('fullName') ?? '').trim();
    const ph = String(f.get('phone') ?? '').trim();
    const next: typeof errors = {};
    if (name.length < 2) next.fullName = 'Enter your name';
    if (ph && !/^\+?[0-9\s-]{7,16}$/.test(ph)) next.phone = 'Enter a valid phone number';
    setErrors(next);
    if (Object.keys(next).length || !session) return;

    setState('busy');
    try {
      await authApi.updateMe(session.access_token, { fullName: name, phone: ph || null });
      setState('saved');
      router.refresh();
    } catch {
      setState('error');
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field label="Full name" error={errors.fullName}>
        {({ id, describedBy, invalid }) => <Input id={id} name="fullName" defaultValue={fullName ?? ''} autoComplete="name" aria-describedby={describedBy} aria-invalid={invalid || undefined} />}
      </Field>
      <Field label="Phone" error={errors.phone}>
        {({ id, describedBy, invalid }) => <Input id={id} name="phone" type="tel" inputMode="tel" defaultValue={phone ?? ''} autoComplete="tel" aria-describedby={describedBy} aria-invalid={invalid || undefined} />}
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit" loading={state === 'busy'}>
          Save changes
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {state === 'saved' ? 'Saved.' : state === 'error' ? 'Could not save. Try again.' : ''}
        </p>
      </div>
    </form>
  );
}
