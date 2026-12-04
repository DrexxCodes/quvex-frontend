'use client';

import { CreditCard, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/sheet/Sheet';
import { formatNaira } from '@/lib/format';

/**
 * Shown when publishing answers 402. One fee per listing: after paying, resubmitting, pausing and resuming are free.
 * `onPay` returns the Paystack page address; this sheet then sends the seller there and they come back to the edit page.
 */
export function UploadFeeSheet({ open, onOpenChange, amountKobo, onPay }: { open: boolean; onOpenChange: (o: boolean) => void; amountKobo: number; onPay: () => Promise<string> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setBusy(true);
    setError(null);
    try {
      window.location.assign(await onPay());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not open the payment page. Try again.');
      setBusy(false);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Pay the upload fee"
      description="A one-time fee to list this product."
      size="sm"
      dismissible={!busy}
      footer={
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)} disabled={busy}>Not now</Button>
          <Button className="flex-1" onClick={pay} loading={busy}>
            <CreditCard className="size-4" aria-hidden="true" />
            Pay {formatNaira(amountKobo)}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-card bg-primary-soft p-5 text-center">
          <p className="text-sm text-primary-soft-foreground">Upload fee</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums text-primary-soft-foreground">{formatNaira(amountKobo)}</p>
        </div>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />Paid once for this listing. Editing, pausing and resuming never charge again.</li>
          <li className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />You pay on Paystack and come straight back here. Your product is saved as a draft meanwhile.</li>
        </ul>
        {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
      </div>
    </Sheet>
  );
}
