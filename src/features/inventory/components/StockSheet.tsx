'use client';

import { History, Minus, Plus } from 'lucide-react';
import Link from 'next/link';
import { Fragment, useState } from 'react';
import { Sheet } from '@/components/sheet/Sheet';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi, usePaged } from '@/features/orders';
import { formatDate } from '@/lib/format';
import { inventoryApi } from '../api';
import { MOVEMENT_LABEL } from '../constants';
import { buildUpdates, linesOf } from '../lib/lines';
import { parseSaleNote, sellerOrderHref } from '../lib/order-refs';
import type { InventoryItem, Movement } from '../types';

/** The movement note; a sale note links each order number to that order. */
function NoteText({ note }: { note: string | null }) {
  if (!note) return null;
  const sale = parseSaleNote(note);
  if (!sale) return <>{` · ${note}`}</>;
  return (
    <>
      {` · ${sale.prefix} `}
      {sale.orders.map((n, i) => (
        <Fragment key={n}>{i ? ', ' : ''}<Link href={sellerOrderHref(n)} className="font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{n}</Link></Fragment>
      ))}
    </>
  );
}

function History_({ productId }: { productId: string }) {
  const { run, signedIn } = useAuthedApi();
  const list = usePaged<Movement>((cursor) => run((t) => inventoryApi.movements(t, productId, cursor)), productId, signedIn);
  const rows = list.items;

  return (
    <section aria-label="Stock history" className="space-y-2">
      <h3 className="flex items-center gap-2 text-sm font-semibold"><History className="size-4" aria-hidden="true" />History</h3>
      {list.loading ? <Skeleton className="h-20 w-full" /> : null}
      {list.error ? <p role="alert" className="text-sm text-danger">{list.error}</p> : null}
      {!list.loading && !list.error && rows.length === 0 ? <p className="text-sm text-muted-foreground">No changes yet.</p> : null}
      <ul className="divide-y divide-border/60">
        {rows.map((m) => (
          <li key={m.id} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span className="min-w-0">
              <span className="block truncate font-medium">{MOVEMENT_LABEL[m.kind]}{m.variationLabel ? ` · ${m.variationLabel}` : ''}</span>
              <span className="block truncate text-xs text-muted-foreground">{formatDate(m.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}<NoteText note={m.note} /></span>
            </span>
            <span className="shrink-0 text-right"><span className={m.delta < 0 ? 'font-semibold text-danger' : 'font-semibold text-success'}>{m.delta > 0 ? `+${m.delta}` : m.delta}</span><span className="block text-xs text-muted-foreground">now {m.quantityAfter}</span></span>
          </li>
        ))}
      </ul>
      {list.hasMore ? <Button variant="outline" size="sm" onClick={list.loadMore} loading={list.more}>Show older</Button> : null}
    </section>
  );
}

/** One product's stock: edit each counted number, add a note, and read its history. */
export function StockSheet({ item, onClose, onSaved }: { item: InventoryItem | null; onClose: () => void; onSaved: () => void }) {
  return (
    <Sheet open={Boolean(item)} onOpenChange={(o) => !o && onClose()} title={item?.title ?? 'Stock'} description="Set the exact number you have." size="md">
      {item ? <Body key={item.id} item={item} onClose={onClose} onSaved={onSaved} /> : null}
    </Sheet>
  );
}

function Body({ item, onClose, onSaved }: { item: InventoryItem; onClose: () => void; onSaved: () => void }) {
  const { run } = useAuthedApi();
  const lines = linesOf(item);
  const [drafts, setDrafts] = useState<Record<string, string>>(() => Object.fromEntries(lines.map((l) => [l.key, String(l.current)])));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { updates, invalid } = buildUpdates(lines, drafts, note);

  const bump = (key: string, by: number) =>
    setDrafts((d) => {
      const n = Math.max(0, (Number(d[key]) || 0) + by);
      return { ...d, [key]: String(n) };
    });

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await run((t) => inventoryApi.setStock(t, updates));
      onSaved();
      onClose();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }

  if (!lines.length) return <p className="text-sm text-muted-foreground">Turn on stock tracking in the product to count it here.</p>;

  return (
    <div className="space-y-5">
      <ul className="space-y-3">
        {lines.map((l) => {
          const bad = invalid.includes(l.key);
          return (
            <li key={l.key} className="space-y-1.5">
              <label htmlFor={`q-${l.key}`} className="text-sm font-medium">{l.label ?? 'In stock'}</label>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" aria-label="One less" onClick={() => bump(l.key, -1)}><Minus className="size-4" aria-hidden="true" /></Button>
                <input id={`q-${l.key}`} inputMode="numeric" value={drafts[l.key] ?? ''} onChange={(e) => setDrafts((d) => ({ ...d, [l.key]: e.target.value }))} aria-invalid={bad} className="h-11 w-24 rounded-2xl border border-transparent bg-input text-center text-base font-semibold focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 aria-[invalid=true]:border-danger" />
                <Button variant="outline" size="icon" aria-label="One more" onClick={() => bump(l.key, 1)}><Plus className="size-4" aria-hidden="true" /></Button>
                <span className="text-xs text-muted-foreground">was {l.current}{l.held ? ` · ${l.held} held at checkout` : ''}</span>
              </div>
              {bad ? <p role="alert" className="text-sm text-danger">Enter a whole number from 0 to 1,000,000.</p> : null}
            </li>
          );
        })}
      </ul>
      <div className="space-y-1.5">
        <label htmlFor="stock-note" className="text-sm font-medium">Note <span className="font-normal text-muted-foreground">(optional)</span></label>
        <input id="stock-note" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="e.g. New delivery" className="h-11 w-full rounded-2xl border border-transparent bg-input px-4 text-base focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30" />
      </div>
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      <Button className="w-full" onClick={save} loading={busy} disabled={!updates.length || invalid.length > 0}>{updates.length ? `Save ${updates.length === 1 ? 'change' : `${updates.length} changes`}` : 'No changes'}</Button>
      <History_ productId={item.id} />
    </div>
  );
}
