'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { formatNaira, nairaToKobo } from '@/lib/format';
import type { FormValue } from '../form';
import { unitPriceKobo } from '../pricing';
import { RichText } from './RichText';

/** Shows the seller what a shopper will see (Trendora style): gallery, option chips, quantity, live price. Nothing here is saved. */
export function BuyerPreviewSheet({ open, onClose, form }: { open: boolean; onClose: () => void; form: FormValue }) {
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState(0);

  const images = form.media.filter((m) => m.kind === 'image');
  const groups = form.groups.map((g) => ({ ...g, values: g.values.filter((v) => v.label.trim()) })).filter((g) => g.name.trim() && g.values.length);
  const base = nairaToKobo(form.price) ?? 0;
  const adjustments = groups.flatMap((g) => {
    const v = g.values.find((x) => x.key === picked[g.key]);
    return v ? [nairaToKobo(v.adjustment) ?? 0] : [];
  });
  const unit = unitPriceKobo(base, adjustments);
  const missing = groups.some((g) => g.required && !picked[g.key]);
  const compare = nairaToKobo(form.compareAt);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()} title="How shoppers see it" description="Preview only. Nothing is saved or published." size="md">
      <div className="space-y-4">
        <div className="relative aspect-square overflow-hidden rounded-hero bg-soft">
          {images[shot] ? <Image src={images[shot].url} alt="" fill sizes="600px" className="object-cover" /> : <span className="grid h-full place-items-center text-sm text-muted-foreground">No photo yet</span>}
        </div>
        {images.length > 1 ? (
          <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Photos">
            {images.map((m, i) => (
              <button key={m.url} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={i === shot} onClick={() => setShot(i)} className={`relative size-14 shrink-0 overflow-hidden rounded-xl ${i === shot ? 'ring-2 ring-primary' : ''}`}>
                <Image src={m.url} alt="" fill sizes="56px" className="object-cover" />
              </button>
            ))}
          </div>
        ) : null}

        <div>
          <h2 className="text-xl font-semibold tracking-tight">{form.title.trim() || 'Your product name'}</h2>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold">{formatNaira(unit * qty)}</span>
            {compare !== null ? <s className="text-sm text-muted-foreground">{formatNaira(compare)}</s> : null}
          </p>
          {qty > 1 ? <p className="text-xs text-muted-foreground">{formatNaira(unit)} each</p> : null}
        </div>

        {groups.map((g) => (
          <div key={g.key} className="space-y-2">
            <p className="text-sm font-medium">
              {g.name}
              {g.required ? <span className="text-danger"> *</span> : null}
            </p>
            <div className="flex flex-wrap gap-2">
              {g.values.map((v) => {
                const adj = nairaToKobo(v.adjustment) ?? 0;
                return (
                  <Chip key={v.key} selected={picked[g.key] === v.key} onClick={() => setPicked((p) => ({ ...p, [g.key]: p[g.key] === v.key ? '' : v.key }))}>
                    {v.label}
                    {adj > 0 ? <span className="ml-1 opacity-70">+{formatNaira(adj)}</span> : null}
                  </Chip>
                );
              })}
            </div>
          </div>
        ))}

        {form.description.trim() ? <RichText source={form.description} /> : null}

        <div className="flex items-center gap-3 pt-2">
          <div className="flex items-center gap-1 rounded-full bg-muted p-1">
            <Button variant="ghost" size="icon" className="size-9" aria-label="Fewer" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)}>
              <Minus className="size-4" aria-hidden="true" />
            </Button>
            <span className="w-6 text-center font-medium" aria-live="polite">{qty}</span>
            <Button variant="ghost" size="icon" className="size-9" aria-label="More" disabled={qty >= 99} onClick={() => setQty((q) => q + 1)}>
              <Plus className="size-4" aria-hidden="true" />
            </Button>
          </div>
          <Button size="lg" className="grow" disabled>
            {missing ? 'Choose required options' : 'Add to cart'}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
