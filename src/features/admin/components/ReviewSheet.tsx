'use client';

import { Check, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Input';
import { RichText } from '@/features/product';
import { ApiError } from '@/lib/api';
import { formatNaira } from '@/lib/format';
import { adminApi } from '../api';
import { errorText, useAdminApi } from '../hooks/use-admin-api';
import type { ReviewDetail } from '../types';

interface Props {
  id: string | null;
  onClose: () => void;
  onDecide: (id: string, d: { kind: 'approve' } | { kind: 'reject'; reason: string }) => Promise<void>;
}

/** Everything a reviewer needs on one sheet: photos, price, description, variations, who is selling. */
export function ReviewSheet({ id, onClose, onDecide }: Props) {
  const { run, signedIn } = useAdminApi();
  const [loaded, setLoaded] = useState<{ id: string; detail: ReviewDetail | null; error: string | null } | null>(null);
  const [shot, setShot] = useState(0);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState<'approve' | 'reject' | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Only trust what was loaded for the id that is open now, so a previous product never flashes.
  const current = loaded && loaded.id === id ? loaded : null;
  const detail = current?.detail ?? null;
  const loadError = current?.error ?? null;

  useEffect(() => {
    if (!id || !signedIn) return;
    let live = true;
    run((t) => adminApi.review(t, id))
      .then((d) => live && setLoaded({ id, detail: d, error: null }))
      .catch((e) => live && setLoaded({ id, detail: null, error: e instanceof ApiError && e.status === 404 ? 'This product no longer exists.' : errorText(e) }));
    return () => {
      live = false;
    };
  }, [id, signedIn, run]);

  function finish() {
    setShot(0);
    setRejecting(false);
    setReason('');
    setError(null);
    onClose();
  }

  async function decide(d: { kind: 'approve' } | { kind: 'reject'; reason: string }) {
    if (!id) return;
    setBusy(d.kind);
    setError(null);
    try {
      await onDecide(id, d);
      setBusy(null);
      finish();
    } catch (e) {
      // 409: someone else already decided. Close so the refreshed queue shows the truth.
      if (e instanceof ApiError && e.status === 409) {
        setBusy(null);
        finish();
        return;
      }
      setError(errorText(e));
      setBusy(null);
    }
  }

  const p = detail?.product;
  const images = p?.media.filter((m) => m.kind === 'image') ?? [];
  const reasonOk = reason.trim().length >= 3;

  return (
    <Sheet
      open={id !== null}
      onOpenChange={(o) => !o && busy === null && finish()}
      title="Review product"
      description={detail ? `From ${detail.business.storeName} (@${detail.business.username})` : undefined}
      size="lg"
      dismissible={busy === null}
      footer={
        detail && p?.status === 'pending_review' ? (
          rejecting ? (
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setRejecting(false)} disabled={busy !== null}>Back</Button>
              <Button variant="danger" className="flex-1" onClick={() => void decide({ kind: 'reject', reason: reason.trim() })} loading={busy === 'reject'} disabled={!reasonOk}>
                <X className="size-4" aria-hidden="true" /> Send rejection
              </Button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Button variant="danger" className="flex-1" onClick={() => setRejecting(true)} disabled={busy !== null}><X className="size-4" aria-hidden="true" /> Reject</Button>
              <Button className="flex-1" onClick={() => void decide({ kind: 'approve' })} loading={busy === 'approve'}><Check className="size-4" aria-hidden="true" /> Approve</Button>
            </div>
          )
        ) : undefined
      }
    >
      {loadError ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{loadError}</p> : null}
      {!detail && !loadError ? (
        <div className="space-y-3" aria-busy="true"><Skeleton className="aspect-video w-full rounded-hero" /><Skeleton className="h-6 w-2/3" /><Skeleton className="h-24 w-full" /></div>
      ) : null}
      {detail && p ? (
        <div className="space-y-5">
          {p.status !== 'pending_review' ? <p role="status" className="rounded-card bg-warning-soft px-4 py-3 text-sm text-warning">This product is no longer waiting for review (now {p.status.replace('_', ' ')}).</p> : null}

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3">
              <div className="relative aspect-square overflow-hidden rounded-hero bg-soft">
                {images[shot] ? <Image src={images[shot].url} alt="" fill sizes="600px" className="object-cover" /> : <span className="grid h-full place-items-center text-sm text-muted-foreground">No photo</span>}
              </div>
              {images.length > 1 ? (
                <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Photos">
                  {images.map((m, i) => (
                    <button key={m.id} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={i === shot} onClick={() => setShot(i)} className={`relative size-14 shrink-0 overflow-hidden rounded-xl ${i === shot ? 'ring-2 ring-primary' : ''}`}>
                      <Image src={m.url} alt="" fill sizes="56px" className="object-cover" />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {p.category ? <Badge tone="neutral">{p.category.name}</Badge> : null}
                <Badge tone="neutral">{p.condition === 'new' ? 'New' : 'Used'}</Badge>
                {p.uploadPaid ? <Badge tone="success">Upload fee paid</Badge> : null}
              </div>
              <h2 className="text-xl font-semibold tracking-tight">{p.title}</h2>
              <p className="text-2xl font-bold tabular-nums">
                {p.priceRange && p.priceRange.minKobo !== p.priceRange.maxKobo ? `${formatNaira(p.priceRange.minKobo)} to ${formatNaira(p.priceRange.maxKobo)}` : formatNaira(p.priceKobo ?? 0)}
              </p>
              {p.trackQuantity ? <p className="text-sm text-muted-foreground">{p.stockQuantity ?? 0} in stock</p> : null}
              {p.sku ? <p className="text-sm text-muted-foreground">SKU {p.sku}</p> : null}
              {p.tags.length ? <p className="text-sm text-muted-foreground">Tags: {p.tags.join(', ')}</p> : null}
            </div>
          </div>

          {p.description ? <RichText source={p.description} /> : <p className="text-sm text-muted-foreground">No description.</p>}

          {p.variationGroups.length ? (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Options</h3>
              {p.variationGroups.map((g) => (
                <p key={g.id} className="text-sm"><span className="font-medium">{g.name}{g.required ? ' (required)' : ''}:</span> <span className="text-muted-foreground">{g.values.map((v) => (v.priceAdjustmentKobo ? `${v.label} +${formatNaira(v.priceAdjustmentKobo)}` : v.label)).join(', ')}</span></p>
              ))}
            </div>
          ) : null}

          {rejecting ? (
            <div className="space-y-2">
              <label htmlFor="reject-reason" className="text-sm font-medium">Why is it being rejected?</label>
              <Textarea id="reject-reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} placeholder="The seller will read this, so say what to fix." />
              <p className="text-xs text-muted-foreground">{reason.trim().length}/500. The seller can edit and resubmit.</p>
            </div>
          ) : null}
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
        </div>
      ) : null}
    </Sheet>
  );
}
