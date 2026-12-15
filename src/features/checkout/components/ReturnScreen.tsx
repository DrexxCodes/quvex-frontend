'use client';

import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useCart } from '@/features/cart';
import { useSession } from '@/features/auth/hooks/use-session';
import { checkoutApi } from '../api';
import { clearPendingPayment, orderLinkFor, readPendingPayments } from '../storage';
import type { VerifyResult } from '../types';

const MAX_TRIES = 8;

/** Where Paystack sends the buyer back. Asks the server, which asks Paystack, until the payment is settled (the webhook usually got there first). */
export function ReturnScreen() {
  const params = useSearchParams();
  const reference = params.get('reference') ?? params.get('trxref');
  const { clear } = useCart();
  const { ready } = useSession();
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const cleared = useRef(false);
  // read once, before anything else (the app wide sync) can drop the pending record
  const direct = useRef<boolean | null>(null);

  useEffect(() => {
    if (!reference || !ready) return;
    if (direct.current === null) direct.current = readPendingPayments().some((p) => p.reference === reference && p.direct);
    let stop = false;
    const wait = tries === 0 ? 0 : Math.min(1000 * tries, 4000);
    const t = setTimeout(() => {
      checkoutApi
        .verify(reference)
        .then((r) => {
          if (stop) return;
          setResult(r);
          setFailed(false);
          if (r.status === 'pending' && tries < MAX_TRIES) setTries((n) => n + 1);
        })
        .catch(() => {
          if (!stop) setFailed(true);
        });
    }, wait);
    return () => {
      stop = true;
      clearTimeout(t);
    };
  }, [reference, ready, tries]);

  // The cart is emptied only once the money has really gone through.
  useEffect(() => {
    if (result?.status === 'paid' && !cleared.current) {
      cleared.current = true;
      // a Buy now purchase never came from the basket, so the basket stays as it is
      if (!direct.current) clear();
    }
    if (result && result.status !== 'pending') clearPendingPayment(result.reference);
  }, [result, clear]);

  const token = result?.checkoutId ? orderLinkFor(result.checkoutId) : null;
  const trackHref = result?.checkoutId ? `/track/${result.checkoutId}${token ? `?token=${encodeURIComponent(token)}` : ''}` : '/orders';

  if (!reference) {
    return <State icon={XCircle} tone="danger" title="We could not find that payment" body="Open your orders to see where things stand." action={<Link href="/orders" className="font-semibold underline">Go to orders</Link>} />;
  }
  if (failed && !result) {
    return <State icon={Clock} tone="warning" title="We could not check your payment" body="If you were charged, do not worry: your order is saved and will show up. Try checking again." action={<Button onClick={() => { setFailed(false); setTries((n) => n + 1); }}>Check again</Button>} />;
  }
  if (!result || result.status === 'pending') {
    return <State icon={Clock} tone="info" title={tries >= MAX_TRIES ? 'Still waiting for the bank' : 'Confirming your payment'} body={tries >= MAX_TRIES ? 'Paystack has not confirmed it yet. If you were charged, your order will appear within a few minutes.' : 'This takes a few seconds. Please do not close this page.'} action={tries >= MAX_TRIES ? <Link href={trackHref} className="font-semibold underline">Check my orders</Link> : null} busy={tries < MAX_TRIES} />;
  }
  if (result.status === 'paid') {
    return (
      <section role="status" aria-live="polite" className="mx-auto flex max-w-4xl flex-col items-center gap-6 py-6 text-center md:flex-row md:gap-12 md:py-12 md:text-left">
        <Image src="/illustrations/order-confirmed.svg" alt="" width={816} height={621} priority unoptimized className="h-auto w-full max-w-xs md:w-1/2 md:max-w-md" />
        <div className="flex flex-col items-center gap-3 md:flex-1 md:items-start">
          <span className="grid size-12 place-items-center rounded-full bg-success-soft text-success"><CheckCircle2 className="size-6" aria-hidden="true" /></span>
          <h1 className="text-2xl font-bold sm:text-3xl">Payment received</h1>
          <p className="text-muted-foreground">Thank you! The sellers have been told and will start preparing your order.</p>
          <Link href={trackHref} className="tap mt-2 inline-flex h-12 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary-hover">Track my order</Link>
        </div>
      </section>
    );
  }
  if (result.reason === 'out_of_stock') {
    return <State icon={XCircle} tone="danger" title="Sorry, an item just sold out" body="Your payment went through but we could not keep the order, so you are being refunded in full. Paystack returns it to your card, which can take a few days." action={<Link href="/cart" className="font-semibold underline">Back to my cart</Link>} />;
  }
  return <State icon={XCircle} tone="danger" title="The payment did not go through" body="You were not charged for this attempt. Your cart is still saved." action={<Link href="/checkout" className="tap inline-flex h-12 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground">Try again</Link>} />;
}

const TONES = { success: 'bg-success-soft text-success', danger: 'bg-danger-soft text-danger', warning: 'bg-warning-soft text-warning', info: 'bg-info-soft text-info' } as const;

function State({ icon: Icon, tone, title, body, action, busy }: { icon: typeof Clock; tone: keyof typeof TONES; title: string; body: string; action?: React.ReactNode; busy?: boolean }) {
  return (
    <Card className="mx-auto flex max-w-md flex-col items-center gap-3 py-12 text-center" role="status" aria-live="polite" aria-busy={busy || undefined}>
      <span className={`grid size-16 place-items-center rounded-full ${TONES[tone]}`}><Icon className={`size-8 ${busy ? 'animate-pulse' : ''}`} aria-hidden="true" /></span>
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="text-sm text-muted-foreground">{body}</p>
      {action ? <div className="pt-2">{action}</div> : null}
    </Card>
  );
}
