'use client';

import { Lock, MapPin, Store, Truck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { CartLines, MixedCartNotice, QuoteTotals, useCart, useQuote } from '@/features/cart';
import type { CartLine } from '@/features/cart';
import { useMe } from '@/features/auth/hooks/use-me';
import { ApiError } from '@/lib/api';
import { formatNaira } from '@/lib/format';
import { revealForAttention } from '@/lib/reveal';
import { checkoutApi } from '../api';
import { createAttemptKeys } from '../idempotency';
import { toBody, validateForm } from '../schema';
import type { FormErrors } from '../schema';
import { parseStoredLines } from '@/features/cart/lines';
import { clearKeptDirectLines, readDirectRaw, saveOrderLink, savePendingPayment } from '../storage';
import { EMPTY_FORM } from '../types';
import type { CheckoutForm, Fulfilment } from '../types';

const MIN_KOBO = 10_000;
const noopSubscribe = () => () => undefined;

/**
 * Contact, delivery or pickup, and the summary. One Pay button, one Paystack payment, one seller. `direct` is Buy now: the one
 * product saved by the product page, which never enters the basket. Paying needs an account: the proxy sends guests to sign in first (with the basket or
 * the Buy now product kept in the browser), and this screen does the same if the session ends while it is open.
 */
export function CheckoutScreen({ direct = false }: { direct?: boolean }) {
  const router = useRouter();
  const cart = useCart();
  // undefined on the server and during hydration, then the saved text (sessionStorage never changes under us)
  const directRaw = useSyncExternalStore(noopSubscribe, readDirectRaw, () => undefined);
  const ready = direct ? directRaw !== undefined : cart.ready;
  const lines = useMemo<CartLine[]>(() => (direct ? parseStoredLines(directRaw ?? null) : cart.lines), [direct, directRaw, cart.lines]);
  const { me, token, ready: sessionReady } = useMe();
  const [choice, setFulfilment] = useState<Fulfilment>('delivery');
  const { quote, loading, error: quoteError, retry } = useQuote(lines, ready);
  const [form, setForm] = useState<CheckoutForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [busy, setBusy] = useState(false);
  const [rejected, setRejected] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const keyFor = useRef(createAttemptKeys()).current;
  const prefilled = useRef(false);

  // No session (it ended, or the proxy was skipped): back to sign in, and straight back here afterwards.
  useEffect(() => {
    if (sessionReady && !token) router.replace(`/login?next=${encodeURIComponent(direct ? '/checkout?now=1' : '/checkout')}`);
  }, [sessionReady, token, direct, router]);

  // Signed in: start from what we know. Never overwrite what they already typed.
  useEffect(() => {
    if (!me || prefilled.current) return;
    prefilled.current = true;
    setForm((f) => ({ ...f, name: f.name || me.user.fullName || '', email: f.email || me.user.email, phone: f.phone || me.user.phone || '' }));
  }, [me]);

  // After a Pay tap with a bad form: take them to the first field that needs fixing. This has to wait for the render that
  // draws the errors (that is when aria-invalid appears), so it runs as an effect rather than in the click handler.
  useEffect(() => {
    if (!rejected) return;
    const first = document.querySelector<HTMLElement>('form [aria-invalid="true"]');
    revealForAttention(first, first);
  }, [rejected]);

  const set = (k: keyof CheckoutForm) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const group = quote && quote.groups.length === 1 ? quote.groups[0]! : null;
  const pickupAddress = group?.pickupAddress ?? null;
  // a store that stops offering pickup while the buyer is here puts them back on delivery
  const fulfilment: Fulfilment = choice === 'pickup' && quote && !pickupAddress ? 'delivery' : choice;
  const shippingKobo = quote && fulfilment === 'delivery' ? quote.shippingFeeKobo * quote.groups.length : 0;
  const payKobo = quote ? quote.totalKobo + shippingKobo : 0;
  const mixed = Boolean(quote && quote.groups.length > 1);

  const tooSmall = useMemo(() => Boolean(quote && quote.totalKobo < MIN_KOBO), [quote]);
  const canPay = Boolean(quote?.payable) && !mixed && !tooSmall && !busy;

  async function pay() {
    setProblem(null);
    const v = validateForm(form, fulfilment);
    if (!v.ok) {
      setErrors(v.errors);
      setRejected((n) => n + 1);
      return;
    }
    if (!quote?.payable || mixed || !token) return;
    setBusy(true);
    try {
      const fingerprint = JSON.stringify([lines, fulfilment, v.value]);
      const start = await checkoutApi.start(toBody(keyFor(fingerprint), lines, v.value, fulfilment), token);
      clearKeptDirectLines();
      saveOrderLink(start.checkoutId, start.accessToken);
      savePendingPayment({
        reference: start.reference,
        ...(direct ? { direct: true, lines: [] } : { lines: lines.map((l) => ({ productId: l.productId, valueIds: l.valueIds })) }),
        at: Date.now(),
      });
      window.location.assign(start.authorizationUrl);
    } catch (e) {
      setBusy(false);
      if (e instanceof ApiError) {
        if (e.code === 'PICKUP_UNAVAILABLE') {
          setFulfilment('delivery');
          setProblem(e.message);
          retry();
          return;
        }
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

  if (!ready || !sessionReady || !token) return <Skeleton className="mx-auto h-72 max-w-3xl rounded-panel" />;
  if (!lines.length) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-20 text-center">
        <h1 className="text-xl font-bold">Nothing to check out</h1>
        <p className="text-sm text-muted-foreground">{direct ? 'This purchase is no longer available. Open the product and tap Buy now again.' : 'Your basket is empty.'}</p>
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

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          <Card className="space-y-4">
            <h2 className="font-semibold">Contact</h2>
            <Field label="Full name" error={errors.name}>{(a) => <Input id={a.id} autoComplete="name" value={form.name} onChange={set('name')} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}</Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" hint="Your receipt and order link go here." error={errors.email}>{(a) => <Input id={a.id} type="email" inputMode="email" autoComplete="email" value={form.email} onChange={set('email')} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}</Field>
              <Field label="Phone" hint={fulfilment === 'pickup' ? 'The seller may call about your pickup.' : 'The seller may call to deliver.'} error={errors.phone}>{(a) => <Input id={a.id} type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} aria-invalid={a.invalid} aria-describedby={a.describedBy} />}</Field>
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="font-semibold">How do you want it?</h2>
            <div role="radiogroup" aria-label="Delivery or pickup" className="grid gap-3 sm:grid-cols-2">
              <FulfilmentOption selected={fulfilment === 'delivery'} onSelect={() => setFulfilment('delivery')} icon={Truck} title="Delivery" detail={quote ? (quote.shippingFeeKobo > 0 ? `${formatNaira(quote.shippingFeeKobo)} delivery fee` : 'No delivery fee') : '...'} />
              <FulfilmentOption selected={fulfilment === 'pickup'} onSelect={() => setFulfilment('pickup')} disabled={!pickupAddress} icon={Store} title="Pick up" detail={!quote ? '...' : pickupAddress ? 'Free, collect from the seller' : 'This store does not offer pickup'} />
            </div>
            {fulfilment === 'pickup' && pickupAddress ? (
              <p className="flex items-start gap-2 rounded-card bg-primary-soft px-4 py-3 text-sm text-primary-soft-foreground"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />Collect from {group?.seller.storeName}: {pickupAddress}. You will get this address again once you have paid.</p>
            ) : null}
          </Card>

          {fulfilment === 'delivery' ? (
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
          ) : null}

          {quote ? <MixedCartNotice quote={quote} /> : null}

          {quote ? <div className={loading ? 'opacity-70' : ''}><CartLines quote={quote} readOnly={direct} /></div> : quoteError ? <div role="alert" className="space-y-3 py-6 text-center"><p className="text-sm text-danger">{quoteError}</p><Button variant="outline" onClick={retry}>Try again</Button></div> : <Skeleton className="h-40 rounded-panel" />}
        </div>

        <Card className="space-y-4 lg:sticky lg:top-24">
          <h2 className="font-semibold">Order summary</h2>
          {quote ? <QuoteTotals quote={quote} delivery={{ label: fulfilment === 'delivery' ? 'Delivery' : 'Pickup', kobo: shippingKobo }} /> : <Skeleton className="h-24" />}
          {tooSmall ? <p role="alert" className="rounded-card bg-warning-soft px-3 py-2 text-sm text-warning">Orders must be at least {formatNaira(MIN_KOBO)}. Add something more.</p> : null}
          {quote && !quote.payable ? <p role="alert" className="rounded-card bg-warning-soft px-3 py-2 text-sm text-warning">Some items need your attention. <Link href="/cart" className="font-semibold underline">Review your basket</Link>.</p> : null}
          {problem ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{problem}</p> : null}
          <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!canPay}><Lock className="size-4" aria-hidden="true" />Pay {quote ? formatNaira(payKobo) : ''}</Button>
          <p className="text-center text-xs text-muted-foreground">You will pay on Paystack. Stock is held for you while you pay.</p>
        </Card>
      </div>
    </form>
  );
}

function FulfilmentOption({ selected, onSelect, disabled = false, icon: Icon, title, detail }: { selected: boolean; onSelect: () => void; disabled?: boolean; icon: typeof Truck; title: string; detail: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={`tap flex items-start gap-3 rounded-card border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${selected ? 'border-primary bg-primary-soft' : 'border-border bg-card hover:bg-muted'}`}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-muted-foreground">{detail}</span>
      </span>
    </button>
  );
}
