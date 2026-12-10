'use client';

import { ImagePlus, X } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Field, Textarea } from '@/components/ui/Input';
import { QuantityStepper } from '@/features/cart/components/QuantityStepper';
import { useSupabase } from '@/features/auth/hooks/use-session';
import { cn } from '@/lib/cn';
import { formatNaira } from '@/lib/format';
import { ordersApi } from '../api';
import { errorText } from '../hooks/use-api';
import type { Access, OrderDetail, Refund } from '../types';

const BUCKET = 'refund-evidence';
const MAX_PHOTOS = 3;
const MAX_BYTES = 5 * 1024 * 1024;

/** Pick items and units, say what went wrong, add up to 3 photos (accounts only). The seller answers first; the buyer can escalate after. */
export function RefundSheet({ order, access, userId, open, onClose, onDone }: {
  order: OrderDetail;
  access: Access;
  userId: string | null;
  open: boolean;
  onClose: () => void;
  onDone: (r: Refund) => void;
}) {
  const supabase = useSupabase();
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [reason, setReason] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refundable = order.items.filter((i) => i.quantity - i.refundedQuantity > 0);
  const chosen = refundable.filter((i) => picked[i.id]);
  const amount = chosen.reduce((n, i) => n + i.unitPriceKobo * (picked[i.id] ?? 0), 0);
  const canPhoto = Boolean(supabase && userId);

  const toggle = (id: string) => setPicked((p) => { const n = { ...p }; if (n[id]) delete n[id]; else n[id] = 1; return n; });

  async function addPhotos(files: FileList | null) {
    if (!files || !supabase || !userId) return;
    setError(null);
    setUploading(true);
    try {
      const next = [...photos];
      for (const f of Array.from(files)) {
        if (next.length >= MAX_PHOTOS) break;
        if (!f.type.startsWith('image/')) { setError('Only photos can be attached.'); continue; }
        if (f.size > MAX_BYTES) { setError('Each photo must be under 5 MB.'); continue; }
        const path = `${userId}/${crypto.randomUUID()}.${f.type.split('/')[1] ?? 'jpg'}`;
        const { error: e } = await supabase.storage.from(BUCKET).upload(path, f, { contentType: f.type });
        if (e) throw e;
        next.push(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
      }
      setPhotos(next);
    } catch {
      setError('Could not upload the photo. Try again.');
    } finally {
      setUploading(false);
    }
  }

  async function submit() {
    setError(null);
    if (!chosen.length) return setError('Choose at least one item.');
    if (reason.trim().length < 5) return setError('Tell us what went wrong.');
    setBusy(true);
    try {
      const r = await ordersApi.requestRefund(access, order.id, { items: chosen.map((i) => ({ orderItemId: i.id, quantity: picked[i.id]! })), reason: reason.trim(), photos });
      onDone(r);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => !o && !busy && onClose()}
      title="Ask for a refund"
      description={`Order ${order.orderNumber}`}
      footer={<Button size="lg" className="w-full" loading={busy} disabled={uploading || !chosen.length} onClick={() => void submit()}>Request {chosen.length ? formatNaira(amount) : 'refund'}</Button>}
    >
      <div className="space-y-5">
        <fieldset className="space-y-2">
          <legend className="mb-1 text-sm font-semibold">Which items?</legend>
          {refundable.map((i) => {
            const left = i.quantity - i.refundedQuantity;
            const on = Boolean(picked[i.id]);
            return (
              <div key={i.id} className={cn('flex items-center gap-3 rounded-card border p-3', on ? 'border-primary bg-primary-soft/40' : 'border-border')}>
                <label className="flex min-w-0 flex-1 items-center gap-3">
                  <input type="checkbox" checked={on} onChange={() => toggle(i.id)} className="size-5 accent-[var(--primary)]" />
                  <span className="min-w-0"><span className="block truncate text-sm font-medium">{i.title}</span><span className="block text-xs text-muted-foreground">{formatNaira(i.unitPriceKobo)} each · {left} left</span></span>
                </label>
                {on && left > 1 ? <QuantityStepper value={picked[i.id] ?? 1} max={left} onChange={(n) => setPicked((p) => ({ ...p, [i.id]: n }))} label={`Units of ${i.title}`} /> : null}
              </div>
            );
          })}
        </fieldset>

        <Field label="What went wrong?">{(a) => <Textarea id={a.id} rows={4} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Arrived damaged, wrong size..." />}</Field>

        <div className="space-y-2">
          <p className="text-sm font-semibold">Photos <span className="font-normal text-muted-foreground">(optional, up to {MAX_PHOTOS})</span></p>
          {canPhoto ? (
            <div className="flex flex-wrap gap-2">
              {photos.map((u) => (
                <span key={u} className="relative size-20 overflow-hidden rounded-xl bg-muted">
                  <Image src={u} alt="Evidence photo" fill sizes="80px" className="object-cover" />
                  <button type="button" aria-label="Remove photo" onClick={() => setPhotos((p) => p.filter((x) => x !== u))} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white"><X className="size-3.5" aria-hidden="true" /></button>
                </span>
              ))}
              {photos.length < MAX_PHOTOS ? (
                <label className="tap grid size-20 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-border text-muted-foreground hover:bg-muted">
                  <ImagePlus className="size-5" aria-hidden="true" /><span className="sr-only">Add photo</span>
                  <input type="file" accept="image/*" multiple className="sr-only" disabled={uploading} onChange={(e) => { void addPhotos(e.target.files); e.target.value = ''; }} />
                </label>
              ) : null}
            </div>
          ) : (
            <p className="rounded-card bg-soft px-3 py-2 text-sm text-muted-foreground">Photos can only be added when you are signed in. You can still send this request without them.</p>
          )}
        </div>

        {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
      </div>
    </Sheet>
  );
}
