'use client';

import { MapPin } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Textarea } from '@/components/ui/Input';
import { authApi, useSession } from '@/features/auth';
import { ApiError } from '@/lib/api';

const MIN = 5;
const MAX = 200;

/** Settings card: where buyers can collect their orders. Empty means this store does not offer pickup. */
export function StorePickup({ pickupAddress }: { pickupAddress: string | null }) {
  const router = useRouter();
  const { session } = useSession();
  const [saved, setSaved] = useState(pickupAddress ?? '');
  const [value, setValue] = useState(pickupAddress ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const text = value.trim();
  const invalid = text.length > 0 && text.length < MIN ? `Enter the full address (at least ${MIN} characters)` : undefined;
  const changed = text !== saved;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!session || invalid || !changed) return;
    setBusy(true);
    setError(null);
    setDone(false);
    try {
      await authApi.updateStore(session.access_token, { pickupAddress: text === '' ? null : text });
      setSaved(text);
      setDone(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="space-y-4 p-4 sm:p-6">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight"><MapPin className="size-5" aria-hidden="true" />Pickup address</h2>
        <p className="text-sm text-muted-foreground">Buyers can choose to collect from you instead of paying for delivery. They see this address only after they have paid. Leave it empty if you do not offer pickup.</p>
      </div>
      <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-3">
        <Field label="Address" hint="Street, area, city and a landmark if it helps." error={invalid}>
          {(a) => <Textarea id={a.id} rows={3} maxLength={MAX} value={value} onChange={(e) => { setValue(e.target.value); setDone(false); }} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}
        </Field>
        {error ? <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
        <div className="flex items-center gap-3">
          <Button type="submit" size="sm" loading={busy} disabled={!changed || Boolean(invalid)}>{text === '' && saved !== '' ? 'Turn pickup off' : 'Save address'}</Button>
          {done ? <p role="status" className="text-sm text-muted-foreground">Saved.</p> : null}
        </div>
      </form>
    </Card>
  );
}
