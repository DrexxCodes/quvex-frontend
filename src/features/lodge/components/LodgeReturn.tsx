'use client';

import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { lodgeApi } from '../api';
import type { PayOutcome } from '../types';

/** Where Paystack sends the student back. Asks the server where the payment stands (the webhook may be a few seconds behind) and retries while it is pending. */
export function LodgeReturn() {
  const params = useSearchParams();
  const reference = params.get('reference') ?? params.get('trxref') ?? '';
  const { run, signedIn, ready } = useAuthedApi();
  const [out, setOut] = useState<PayOutcome | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!ready || !signedIn || !reference) return;
    if (out && out.status !== 'pending') return;
    const t = setTimeout(() => {
      run((tk) => lodgeApi.verify(tk, reference)).then((r) => { setOut(r); setError(null); }).catch((e) => setError(errorText(e))).finally(() => setTries((n) => n + 1));
    }, tries === 0 ? 0 : 2500);
    return () => clearTimeout(t);
  }, [ready, signedIn, reference, run, out, tries]);

  const stalled = (out?.status === 'pending' || error) && tries >= 8;
  const go = (href: string) => window.location.assign(href);

  return (
    <div className="mx-auto max-w-md py-10">
      <Card className="space-y-4 text-center">
        {!reference ? (
          <><XCircle className="mx-auto size-12 text-danger" aria-hidden="true" /><h1 className="text-xl font-bold">Nothing to check</h1><p className="text-sm text-muted-foreground">This page needs a payment reference.</p><Button onClick={() => go('/lodges')}>Browse lodges</Button></>
        ) : ready && !signedIn ? (
          <><h1 className="text-xl font-bold">Sign in to see your booking</h1><p className="text-sm text-muted-foreground">Your payment is safe. Sign in with the account you paid from.</p><Button onClick={() => go(`/login?next=${encodeURIComponent(`/lodges/return?reference=${reference}`)}`)}>Sign in</Button></>
        ) : out?.status === 'paid' ? (
          <><CheckCircle2 className="mx-auto size-14 text-success" aria-hidden="true" /><h1 className="text-xl font-bold">Payment received</h1><p className="text-sm text-muted-foreground">Your money is held safely in escrow. The agent&apos;s contact details are in your booking. Visit the lodge, then confirm when you are happy.</p><Button size="lg" className="w-full" onClick={() => go(`/account/lodges/${out.escrowId}`)}>Open my booking</Button></>
        ) : out?.status === 'failed' ? (
          <><XCircle className="mx-auto size-14 text-danger" aria-hidden="true" /><h1 className="text-xl font-bold">{out.reason === 'listing_taken' ? 'Another student got there first' : 'Payment did not go through'}</h1><p className="text-sm text-muted-foreground">{out.reason === 'listing_taken' ? 'This lodge was secured a moment earlier. Your payment is being refunded in full.' : 'You were not charged. You can try again.'}</p><Button onClick={() => go('/lodges')}>Browse lodges</Button></>
        ) : stalled ? (
          <><Clock className="mx-auto size-12 text-warning" aria-hidden="true" /><h1 className="text-xl font-bold">Still confirming</h1><p className="text-sm text-muted-foreground">{error ?? 'Paystack has not confirmed yet.'} If you were charged, the booking appears under My lodges within a few minutes.</p><Button onClick={() => go('/account/lodges')}>My lodge bookings</Button></>
        ) : (
          <div aria-busy="true" role="status"><div className="mx-auto size-12 animate-spin rounded-full border-4 border-muted border-t-primary" /><h1 className="mt-4 text-xl font-bold">Confirming your payment</h1><p className="text-sm text-muted-foreground">This takes a few seconds. Please do not close this page.</p></div>
        )}
      </Card>
    </div>
  );
}
