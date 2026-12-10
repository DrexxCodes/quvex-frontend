'use client';

import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { useAuthedApi, errorText } from '@/features/orders/hooks/use-api';
import { lodgeApi } from '../api';
import { SAFETY_POINTS } from '../constants';
import type { LodgeDetail } from '../types';
import { PriceBreakdown } from './PriceBreakdown';

/**
 * Pay for a lodge. An account is required: guests see a sign-in prompt, not a form. The agreement checkbox is part of the booking
 * (the agency fee is disclosed above it). One idempotency key per open sheet, so a double tap opens one payment.
 */
export function BookingSheet({ lodge, open, onClose }: { lodge: LodgeDetail; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { run, signedIn, ready } = useAuthedApi();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const key = useRef<string>('');
  const q = lodge.quote;

  const valid = name.trim().length >= 2 && /^[0-9+()\-\s]{7,20}$/.test(phone.trim()) && agree;

  async function pay() {
    if (!valid || busy) return;
    setError(null);
    setBusy(true);
    key.current ||= crypto.randomUUID();
    try {
      const out = await run((t) => lodgeApi.checkout(t, { lodgeId: lodge.id, contactName: name.trim(), contactPhone: phone.trim(), idempotencyKey: key.current }));
      window.location.assign(out.authorizationUrl);
    } catch (e) {
      key.current = '';
      setError(errorText(e));
      setBusy(false);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => !o && !busy && onClose()}
      dismissible={!busy}
      title="Book this lodge"
      description={lodge.title}
      footer={signedIn ? <Button size="lg" className="w-full" loading={busy} disabled={!valid} onClick={() => void pay()}>Pay securely</Button> : undefined}
    >
      {!ready ? null : !signedIn ? (
        <div className="space-y-4 py-2 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><ShieldCheck className="size-7" aria-hidden="true" /></span>
          <p className="font-semibold">Sign in to book a lodge</p>
          <p className="text-sm text-muted-foreground">Lodge payments need an account so your booking, your money and any dispute stay safe and in one place.</p>
          <Button size="lg" className="w-full" onClick={() => router.push(`/login?next=${encodeURIComponent(`/lodges/${lodge.slug}`)}`)}>Sign in or create an account</Button>
        </div>
      ) : (
        <div className="space-y-5">
          <PriceBreakdown rent={lodge.annualRentKobo} caution={lodge.cautionFeeKobo} agency={lodge.agencyFeeKobo} service={q.serviceFeeKobo} total={q.totalKobo} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Your full name">{(a) => <Input id={a.id} autoComplete="name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />}</Field>
            <Field label="Phone number" hint="The agent calls you on this number">{(a) => <Input id={a.id} type="tel" autoComplete="tel" inputMode="tel" value={phone} maxLength={20} onChange={(e) => setPhone(e.target.value)} placeholder="0801 234 5678" />}</Field>
          </div>
          <ul className="space-y-1.5 rounded-card bg-soft p-3 text-sm text-muted-foreground">{SAFETY_POINTS.map((p) => <li key={p}>• {p}</li>)}</ul>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" />
            <span>I found this lodge on Quvex, I understand the agency fee shown above, and I agree to pay only through Quvex. Read the <Link href="/lodges" className="font-medium underline">safety tips</Link>.</span>
          </label>
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
        </div>
      )}
    </Sheet>
  );
}
