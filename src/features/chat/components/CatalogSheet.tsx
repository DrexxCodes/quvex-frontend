'use client';

import { Search, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { chatApi } from '../api';
import { ITEM_LABEL } from '../constants';
import type { Attachment, Catalog, ItemType } from '../types';
import { AttachmentCard } from './AttachmentCard';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Sends the item. Resolves when it has gone. */
  onSend: (item: Attachment) => Promise<void> | void;
  onView: (item: Attachment) => void;
}

/** A seller's (or agent's) own live products, lodges and roommate spaces, ready to attach to a message. */
export function CatalogSheet({ open, onOpenChange, onSend, onView }: Props) {
  const { run } = useAuthedApi();
  const [kind, setKind] = useState<ItemType | null>(null);
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [data, setData] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    // the first load has no kind yet: the server answers for products and tells how many of each I have, then we jump to the first kind I have
    run((t) => chatApi.catalog(t, kind ?? 'product', debounced))
      .then(async (d) => {
        if (!alive) return;
        if (!kind) {
          const first = (['product', 'lodge', 'roommate_post'] as const).find((k) => d.counts[k] > 0) ?? 'product';
          if (first !== 'product') {
            const again = await run((t) => chatApi.catalog(t, first, debounced));
            if (!alive) return;
            setKind(first);
            setData(again);
            return;
          }
          setKind('product');
        }
        setData(d);
        setError(null);
      })
      .catch((e: unknown) => alive && setError(errorText(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [open, kind, debounced, run]);

  const kinds = (['product', 'lodge', 'roommate_post'] as const).filter((k) => !data || data.counts[k] > 0 || k === kind);
  const none = data && !data.counts.product && !data.counts.lodge && !data.counts.roommate_post;

  const pick = async (item: Attachment) => {
    setSending(`${item.type}:${item.id}`);
    try {
      await onSend(item);
      onOpenChange(false);
    } finally {
      setSending(null);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Share from your catalog" description="Pick one of your live listings to send in this chat." size="md">
      <div className="space-y-4">
        {none ? (
          <p className="rounded-card bg-soft px-4 py-8 text-center text-sm text-muted-foreground">You have nothing live to share yet. Publish a product, lodge or roommate space first.</p>
        ) : (
          <>
            <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Kind of item">
              {kinds.map((k) => <Chip key={k} selected={kind === k} onClick={() => setKind(k)}>{ITEM_LABEL[k]}{data ? ` (${data.counts[k]})` : ''}</Chip>)}
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your listings" aria-label="Search your listings" className="h-11 pl-10" />
            </div>
          </>
        )}
        {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
        {(loading || !data) && !data && !error ? <div className="space-y-2" aria-busy="true"><Skeleton className="h-20 rounded-card" /><Skeleton className="h-20 rounded-card" /></div> : null}
        {data && !data.items.length && !none ? <p className="py-6 text-center text-sm text-muted-foreground">{debounced ? 'Nothing matches that search.' : 'Nothing live here.'}</p> : null}
        <ul className="space-y-2">
          {data?.items.map((item) => (
            <li key={`${item.type}:${item.id}`} className="flex items-center gap-2 rounded-card border border-border/60 p-1.5">
              <AttachmentCard item={item} onOpen={onView} className="flex-1 bg-transparent p-1" />
              <Button size="sm" onClick={() => void pick(item)} loading={sending === `${item.type}:${item.id}`} disabled={sending !== null} aria-label={`Send ${item.title}`}>
                <Send className="size-4" aria-hidden="true" />Send
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}
