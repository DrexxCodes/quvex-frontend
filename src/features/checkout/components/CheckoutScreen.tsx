'use client';

import { Lock } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { CartLines, QuoteTotals, useCart, useQuote } from '@/features/cart';
import { useMe } from '@/features/auth/hooks/use-me';
import { ApiError } from '@/lib/api';
import { formatNaira } from '@/lib/format';
import { checkoutApi } from '../api';
import { createAttemptKeys } from '../idempotency';
import { toBody, validateForm } from '../schema';
import type { FormErrors } from '../schema';
import { saveOrderLink, savePendingPayment } from '../storage';
import { EMPTY_FORM } from '../types';
import type { CheckoutForm } from '../types';

const MIN_KOBO = 10_000;

/** Contact, delivery and the grouped summary. One Pay button: one Paystack payment for every seller in the cart. Guests are welcome. */
export function CheckoutScreen() {
  const { lines, ready } = useCart();
  const { me, token } = useMe();
  const { quote, loading, error: quoteError, retry } = useQuote(lines, ready);
  const [form, setForm] = useState<CheckoutForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const keyFor = useRef(createAttemptKeys()).current;
  const prefilled = useRef(false);

  // Signed in: start from what we know. Never overwrite what they already typed.
  useEffect(() => {
    if (!me || prefilled.current) return;
    prefilled.current = true;
    setForm((f) => ({ ...f, name: f.name || me.user.fullName || '', email: f.email || me.user.email, phone: f.phone || me.user.phone || '' }));
  }, [me]);

  const set = (k: keyof CheckoutForm) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const tooSmall = useMemo(() => Boolean(quote && quote.totalKobo < MIN_KOBO), [quote]);
  const canPay = Boolean(quote?.payable) && !tooSmall && !busy;

  async function pay() {
    setProblem(null);
    const v = validateForm(form);
    if (!v.ok) {
      setErrors(v.errors);
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    if (!quote?.payable) return;
    setBusy(true);
    try {
      const fingerprint = JSON.stringify([lines, v.value]);
      const start = await checkoutApi.start(toBody(keyFor(fingerprint), lines, v.value), token);
      saveOrderLink(start.checkoutId, start.accessToken);
      savePendingPayment({ reference: start.reference, lines: lines.map((l) => ({ productId: l.productId, valueIds: l.valueIds })), at: Date.now() });
      window.location.assign(start.authorizationUrl);
    } catch (e) {
      setBusy(false);
      if (e instanceof ApiError) {
        if (e.code === 'OUT_OF_STOCK' || e.code === 'CART_CHANGED') {
          setProblem(e.message);
          retry();
          return;
        }
        setProblem(e.status === 502 || e.status === 503 ? 'Payments are having trouble right now. Please try again in a moment.' : e.message);
        return;
      }
      setProblem('We could not reach the store. Check your connection and try again.');
    }
  }

  if (!ready) return <Skeleton className="mx-auto h-72 max-w-3xl rounded-panel" />;
  if (!lines.length) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-20 text-center">
        <h1 className="text-xl font-bold">Nothing to check out</h1>
        <p className="text-sm text-muted-foreground">Your cart is empty.</p>
        <Link href="/categories" className="tap inline-flex h-12 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground">Browse categories</Link>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void pay();
      }}
      className="mx-auto max-w-5xl space-y-5"
    >
      <h1 className="text-2xl font-bold tracking-tight">Checkout</h1>
      {!me ? <p className="rounded-card bg-primary-soft px-4 py-3 text-sm text-primary-soft-foreground">Checking out as a guest. <Link href="/login?next=/checkout" className="font-semibold underline">Sign in</Link> to keep your orders in your account.</p> : null}

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          <Card className="space-y-4">
            <h2 className="font-semibold">Contact</h2>
            <Field label="Full name" error={errors.name}>{(a) => <Input id={a.id} autoComplete="name" value={form.name} onChange={set('name')} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}</Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" hint="Your receipt and order link go here." error={errors.email}>{(a) => <Input id={a.id} type="email" inputMode="email" autoComplete="email" value={form.email} onChange={set('email')} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}</Field>
              <Field label="Phone" hint="The seller may call to deliver." error={errors.phone}>{(a) => <Input id={a.id} type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}</Field>
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-semibold">Delivery address</h2>
            <Field label="Street address" error={errors.address}>{(a) => <Input id={a.id} autoComplete="street-address" value={form.address} onChange={set('address')} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}</Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="City" error={errors.city}>{(a) => <Input id={a.id} autoComplete="address-level2" value={form.city} onChange={set('city')} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}</Field>
              <Field label="State" error={errors.state}>{(a) => <Input id={a.id} autoComplete="address-level1" value={form.state} onChange={set('state')} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}</Field>
            </div>
            <Field label="Landmark (optional)" error={errors.landmark}>{(a) => <Input id={a.id} value={form.landmark} onChange={set('landmark')} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}</Field>
            <Field label="Note to the seller (optional)" error={errors.note}>{(a) => <Textarea id={a.id} rows={3} maxLength={300} value={form.note} onChange={set('note')} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}</Field>
          </Card>

          {quote ? <div className={loading ? 'opacity-70' : ''}><CartLines quote={quote} /></div> : quoteError ? <div role="alert" className="space-y-3 py-6 text-center"><p className="text-sm text-danger">{quoteError}</p><Button variant="outline" onClick={retry}>Try again</Button></div> : <Skeleton className="h-40 rounded-panel" />}
        </div>

        <Card className="space-y-4 lg:sticky lg:top-24">
          <h2 className="font-semibold">Order summary</h2>
          {quote ? <QuoteTotals quote={quote} /> : <Skeleton className="h-24" />}
          {quote && quote.groups.length > 1 ? <p className="text-xs text-muted-foreground">One payment. {quote.groups.length} sellers will each prepare their own order.</p> : null}
          {tooSmall ? <p role="alert" className="rounded-card bg-warning-soft px-3 py-2 text-sm text-warning">Orders must be at least {formatNaira(MIN_KOBO)}. Add something more.</p> : null}
          {quote && !quote.payable ? <p role="alert" className="rounded-card bg-warning-soft px-3 py-2 text-sm text-warning">Some items need your attention. <Link href="/cart" className="font-semibold underline">Review your cart</Link>.</p> : null}
          {problem ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{problem}</p> : null}
          <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!canPay}><Lock className="size-4" aria-hidden="true" />Pay {quote ? formatNaira(quote.totalKobo) : ''}</Button>
          <p className="text-center text-xs text-muted-foreground">You will pay on Paystack. Stock is held for you while you pay.</p>
        </Card>
      </div>
    </form>
  );
}
