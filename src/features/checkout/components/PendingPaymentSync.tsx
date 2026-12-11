'use client';

import { useEffect, useRef } from 'react';
import { lineKey, useCart } from '@/features/cart';
import { checkoutApi } from '../api';
import { clearPendingPayment, readPendingPayments } from '../storage';

/**
 * Mounted once, app wide. If the buyer paid on Paystack but never came back to our return page (closed the tab, lost signal), the
 * server still knows the payment went through. On the next visit we ask about each payment we handed over: paid means the bought
 * lines leave the cart, failed means we stop asking, anything else is asked again next time.
 */
export function PendingPaymentSync() {
  const { ready, remove } = useCart();
  const ran = useRef(false);

  useEffect(() => {
    if (!ready || ran.current) return;
    ran.current = true;
    for (const p of readPendingPayments()) {
      checkoutApi
        .verify(p.reference)
        .then((r) => {
          if (r.status === 'pending') return;
          if (r.status === 'paid') for (const l of p.lines) remove(lineKey(l.productId, l.valueIds));
          clearPendingPayment(p.reference);
        })
        .catch(() => undefined);
    }
  }, [ready, remove]);

  return null;
}
