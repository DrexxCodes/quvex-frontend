import { BedDouble, Package, UserRound } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatNaira } from '@/lib/format';
import { ITEM_LABEL_ONE } from '../constants';
import type { Attachment } from '../types';

const ICON = { product: Package, lodge: BedDouble, roommate_post: UserRound } as const;

/** An item shared in a chat. Tap to see the details. */
export function AttachmentCard({ item, onOpen, mine = false, className }: { item: Attachment; onOpen?: (a: Attachment) => void; mine?: boolean; className?: string }) {
  const Icon = ICON[item.type];
  const body = (
    <>
      <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted text-muted-foreground">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
        ) : (
          <Icon className="size-6" aria-hidden="true" />
        )}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-[11px] font-medium uppercase tracking-wide opacity-70">{ITEM_LABEL_ONE[item.type]}</span>
        <span className="line-clamp-2 text-sm font-semibold">{item.title}</span>
        {item.priceKobo !== null ? <span className="block text-sm font-bold">{formatNaira(item.priceKobo)}{item.priceNote ? <span className="ml-1 text-xs font-normal opacity-70">{item.priceNote}</span> : null}</span> : null}
        {item.subtitle ? <span className="block truncate text-xs opacity-70">{item.subtitle}</span> : null}
      </span>
    </>
  );
  const cls = cn('flex w-full items-center gap-3 rounded-2xl p-2 text-foreground', mine ? 'bg-card/95' : 'bg-soft', className);
  return onOpen ? (
    <button type="button" onClick={() => onOpen(item)} className={cn(cls, 'transition-colors hover:brightness-[0.98]')} aria-label={`View details: ${item.title}`}>{body}</button>
  ) : (
    <div className={cls}>{body}</div>
  );
}
