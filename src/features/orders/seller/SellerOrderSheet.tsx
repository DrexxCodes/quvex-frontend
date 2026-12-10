'use client';

import { useCallback, useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Switch } from '@/components/ui/Switch';
import { formatNaira } from '@/lib/format';
import { sellerOrdersApi } from '../api';
import { OrderView } from '../components/OrderView';
import { SELLER_ACTION_LABEL } from '../constants';
import { errorText, useAuthedApi } from '../hooks/use-api';
import type { OrderDetail, Refund } from '../types';

function RefundDecision({ refund, onDecide }: { refund: Refund; onDecide: (d: { approve: true; restock: boolean } | { approve: false; reason: string }) => Promise<void> }) {
  const [mode, setMode] = useState<'idle' | 'reject'>('idle');
  const [reason, setReason] = useState('');
  const [restock, setRestock] = useState(true);
  const [busy, setBusy] = useState<'approve' | 'reject' | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function go(kind: 'approve' | 'reject') {
    setError(null);
    if (kind === 'reject' && reason.trim().length < 5) return setError('Give the buyer a reason.');
    setBusy(kind);
    try {
      await onDecide(kind === 'approve' ? { approve: true, restock } : { approve: false, reason: reason.trim() });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card className="space-y-3 border-warning/40">
      <div>
        <p className="font-semibold">Refund request: {formatNaira(refund.amountKobo)}</p>
        <p className="text-sm text-muted-foreground">{refund.items.map((i) => `${i.quantity} × ${i.title}`).join(', ')}</p>
        <p className="mt-1 text-sm">&ldquo;{refund.reason}&rdquo;</p>
      </div>
      <p className="text-xs text-muted-foreground">Approving sends the money back to the buyer through Paystack. If you decline, the buyer can ask Quvex to review.</p>
      {mode === 'reject' ? (
        <div className="space-y-2">
          <Field label="Why are you declining?">{(a) => <Textarea id={a.id} rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
          <div className="flex gap-2"><Button variant="danger" loading={busy === 'reject'} onClick={() => void go('reject')}>Decline refund</Button><Button variant="ghost" onClick={() => setMode('idle')}>Back</Button></div>
        </div>
      ) : (
        <>
          <label className="flex items-center justify-between gap-3 rounded-card bg-soft px-3 py-2 text-sm"><span>Put the items back in stock</span><Switch checked={restock} onCheckedChange={setRestock} aria-label="Put the items back in stock" /></label>
          <div className="grid grid-cols-2 gap-2"><Button loading={busy === 'approve'} onClick={() => void go('approve')}>Approve</Button><Button variant="outline" onClick={() => setMode('reject')}>Decline</Button></div>
        </>
      )}
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
    </Card>
  );
}

/** One store order: details, the next step, and any refund waiting for the seller. */
export function SellerOrderSheet({ id, onClose, onChanged }: { id: string | null; onClose: () => void; onChanged: () => void }) {
  const { run } = useAuthedApi();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tracking, setTracking] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (orderId: string) => {
    try {
      setOrder(await run((t) => sellerOrdersApi.get(t, orderId)));
      setError(null);
    } catch (e) {
      setError(errorText(e));
    }
  }, [run]);

  useEffect(() => {
    const t = setTimeout(() => {
      setOrder(null);
      setError(null);
      setTracking('');
      if (id) void load(id);
    }, 0);
    return () => clearTimeout(t);
  }, [id, load]);

  const action = order?.can.sellerAction ?? null;
  const pendingRefund = order?.refunds.filter((r) => r.can.sellerDecide) ?? [];

  async function step() {
    if (!order || !action) return;
    setBusy(true);
    setError(null);
    try {
      setOrder(await run((t) => sellerOrdersApi.step(t, order.id, action, action === 'ship' && tracking.trim() ? tracking.trim() : undefined)));
      setTracking('');
      onChanged();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet
      open={Boolean(id)}
      onOpenChange={(o) => !o && onClose()}
      title={order ? `Order ${order.orderNumber}` : 'Order'}
      size="lg"
      footer={action ? (
        <div className="space-y-2">
          {action === 'ship' ? <Input aria-label="Tracking or rider note (optional)" placeholder="Tracking or rider note (optional)" maxLength={300} value={tracking} onChange={(e) => setTracking(e.target.value)} /> : null}
          <Button size="lg" className="w-full" loading={busy} onClick={() => void step()}>{SELLER_ACTION_LABEL[action]}</Button>
        </div>
      ) : null}
    >
      {error && !order ? <p role="alert" className="py-8 text-center text-sm text-danger">{error}</p> : !order ? <div className="space-y-3" aria-busy="true"><Skeleton className="h-32 rounded-panel" /><Skeleton className="h-48 rounded-panel" /></div> : (
        <div className="space-y-4">
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
          {pendingRefund.map((r) => (
            <RefundDecision key={r.id} refund={r} onDecide={async (d) => { await run((t) => sellerOrdersApi.decide(t, r.id, d)); await load(order.id); onChanged(); }} />
          ))}
          <OrderView order={order} viewer="seller" />
        </div>
      )}
    </Sheet>
  );
}
