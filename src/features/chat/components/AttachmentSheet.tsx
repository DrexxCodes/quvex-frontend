'use client';

import { ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { formatNaira } from '@/lib/format';
import { chatApi } from '../api';
import { ITEM_LABEL_ONE } from '../constants';
import type { Attachment, AttachmentDetail } from '../types';

/** What someone shared: photos, price, facts and a link to the full page. Anyone in the chat can open it. */
export function AttachmentSheet({ item, onClose }: { item: Attachment | null; onClose: () => void }) {
  const { run, signedIn } = useAuthedApi();
  const [detail, setDetail] = useState<AttachmentDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [for_, setFor] = useState<string | null>(null);
  const key = item ? `${item.type}:${item.id}` : null;

  // reset while the sheet is closed or points at another item (adjusting state during render, no effect needed)
  if (key !== for_) {
    setFor(key);
    setDetail(null);
    setError(null);
  }

  useEffect(() => {
    if (!item || !signedIn) return;
    let alive = true;
    run((t) => chatApi.attachment(t, item.type, item.id)).then((d) => alive && setDetail(d)).catch((e: unknown) => alive && setError(errorText(e)));
    return () => {
      alive = false;
    };
  }, [item, signedIn, run]);

  const shown = detail ?? item;
  const photos = detail?.photos.length ? detail.photos : item?.imageUrl ? [item.imageUrl] : [];
  return (
    <Sheet
      open={Boolean(item)}
      onOpenChange={(o) => !o && onClose()}
      title={item ? ITEM_LABEL_ONE[item.type] : 'Item'}
      size="md"
      footer={shown ? (
        <Link href={shown.href} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover">
          Open full page <ExternalLink className="size-4" aria-hidden="true" />
        </Link>
      ) : undefined}
    >
      {shown ? (
        <div className="space-y-4">
          {photos.length ? (
            <ul className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1" aria-label="Photos">
              {photos.map((src) => (
                <li key={src} className="w-[85%] shrink-0 snap-center sm:w-[70%]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-card bg-muted object-cover" />
                </li>
              ))}
            </ul>
          ) : null}
          <div className="space-y-1">
            <h3 className="text-lg font-bold leading-snug">{shown.title}</h3>
            {shown.priceKobo !== null ? <p className="text-xl font-extrabold text-primary">{formatNaira(shown.priceKobo)}{shown.priceNote ? <span className="ml-1.5 text-sm font-normal text-muted-foreground">{shown.priceNote}</span> : null}</p> : null}
            {shown.subtitle ? <p className="text-sm text-muted-foreground">{shown.subtitle}</p> : null}
            {detail && !detail.available ? <Badge tone="warning">No longer available</Badge> : null}
          </div>
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
          {!detail && !error ? <div className="space-y-2" aria-busy="true"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-5 w-1/2" /><Skeleton className="h-16" /></div> : null}
          {detail?.facts.length ? (
            <dl className="divide-y divide-border/60 rounded-card bg-soft px-4">
              {detail.facts.map((f) => (
                <div key={f.label} className="flex items-baseline justify-between gap-4 py-2.5 text-sm"><dt className="text-muted-foreground">{f.label}</dt><dd className="text-right font-medium">{f.value}</dd></div>
              ))}
            </dl>
          ) : null}
          {detail?.description ? <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{detail.description}</p> : null}
          {detail?.ownerName ? <p className="text-xs text-muted-foreground">Listed by {detail.ownerName}</p> : null}
        </div>
      ) : null}
    </Sheet>
  );
}

