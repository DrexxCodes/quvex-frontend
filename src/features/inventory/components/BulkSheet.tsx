'use client';

import { useState } from 'react';
import { Sheet } from '@/components/sheet/Sheet';
import { Button } from '@/components/ui/Button';
import { errorText, useAuthedApi } from '@/features/orders';
import { inventoryApi } from '../api';
import { MAX_BULK } from '../constants';
import { buildUpdates, linesOf } from '../lib/lines';
import type { InventoryItem } from '../types';

/** Edit many counts at once. Only numbers that changed are sent, and the save is all or nothing. */
export function BulkSheet({ open, items, onClose, onSaved }: { open: boolean; items: InventoryItem[]; onClose: () => void; onSaved: () => void }) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()} title="Edit stock in bulk" description="Change any numbers, then save once." size="lg">
      {open ? <Body items={items} onClose={onClose} onSaved={onSaved} /> : null}
    </Sheet>
  );
}

function Body({ items, onClose, onSaved }: { items: InventoryItem[]; onClose: () => void; onSaved: () => void }) {
  const { run } = useAuthedApi();
  const lines = items.flatMap(linesOf);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { updates, invalid } = buildUpdates(lines, drafts, note);
  const tooMany = updates.length > MAX_BULK;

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

  if (!lines.length) return <p className="text-sm text-muted-foreground">No tracked products on this list.</p>;

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-border/60">
        {lines.map((l) => {
          const bad = invalid.includes(l.key);
          const changed = drafts[l.key] !== undefined && drafts[l.key]!.trim() !== '' && !bad && Number(drafts[l.key]) !== l.current;
          return (
            <li key={l.key} className="flex items-center justify-between gap-3 py-2.5">
              <label htmlFor={`b-${l.key}`} className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{l.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{l.label ? `${l.label} · ` : ''}now {l.current}</span>
              </label>
              <input id={`b-${l.key}`} inputMode="numeric" placeholder={String(l.current)} value={drafts[l.key] ?? ''} onChange={(e) => setDrafts((d) => ({ ...d, [l.key]: e.target.value }))} aria-invalid={bad} aria-label={`New stock for ${l.title}${l.label ? `, ${l.label}` : ''}`} className={`h-11 w-24 rounded-2xl border bg-input text-center text-base font-semibold focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 aria-[invalid=true]:border-danger ${changed ? 'border-primary' : 'border-transparent'}`} />
            </li>
          );
        })}
      </ul>
      <div className="sticky bottom-0 -mx-1 space-y-3 bg-card px-1 pt-2">
        <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} aria-label="Note for all changes" placeholder="Note for all changes (optional)" className="h-11 w-full rounded-2xl border border-transparent bg-input px-4 text-base focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30" />
        {invalid.length ? <p role="alert" className="text-sm text-danger">{invalid.length} {invalid.length === 1 ? 'entry is' : 'entries are'} not a whole number from 0 to 1,000,000.</p> : null}
        {tooMany ? <p role="alert" className="text-sm text-danger">Save at most {MAX_BULK} changes at a time.</p> : null}
        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
        <Button className="w-full" onClick={save} loading={busy} disabled={!updates.length || invalid.length > 0 || tooMany}>{updates.length ? `Save ${updates.length} ${updates.length === 1 ? 'change' : 'changes'}` : 'No changes'}</Button>
      </div>
    </div>
  );
}
