'use client';

import { Check, Search, X } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/cn';
import type { Bank } from '../types';
import { searchBanks, uniqueBanks } from '../lib/bank-search';

/**
 * Searchable bank picker (Paystack's list). The list stays hidden until the seller types,
 * then shows the best matches. Choosing a bank closes the list and shows the choice as a chip.
 */
export function BankPicker({ banks, value, onChange, loading }: { banks: Bank[]; value: string; onChange: (code: string) => void; loading?: boolean }) {
  const [q, setQ] = useState('');
  const listId = useId();
  const all = useMemo(() => uniqueBanks(banks), [banks]);
  const typing = q.trim().length > 0;
  const shown = useMemo(() => (typing ? searchBanks(all, q) : []), [all, q, typing]);
  const chosen = all.find((b) => b.code === value);

  const pick = (code: string) => { onChange(code); setQ(''); };

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          role="combobox"
          aria-expanded={typing}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label="Search banks"
          autoComplete="off"
          placeholder={loading ? 'Loading banks…' : 'Search for your bank'}
          value={q}
          disabled={loading}
          onChange={(e) => setQ(e.target.value)}
          className="pl-10"
        />
      </div>

      {chosen && !typing ? (
        <div className="flex min-h-11 items-center justify-between gap-2 rounded-card bg-soft px-3 text-sm">
          <span className="flex items-center gap-2 font-semibold text-primary"><Check className="size-4" aria-hidden />{chosen.name}</span>
          <button type="button" onClick={() => onChange('')} aria-label="Clear chosen bank" className="rounded-full p-1.5 text-muted-foreground hover:bg-muted"><X className="size-4" aria-hidden /></button>
        </div>
      ) : null}

      {typing ? (
        <ul id={listId} role="listbox" aria-label="Banks" className="max-h-48 overflow-y-auto rounded-card bg-soft">
          {!shown.length ? <li className="px-3 py-3 text-sm text-muted-foreground">No bank matches &ldquo;{q.trim()}&rdquo;.</li> : null}
          {shown.map((b) => (
            <li key={b.code} role="option" aria-selected={b.code === value}>
              <button type="button" onClick={() => pick(b.code)} className={cn('flex min-h-11 w-full items-center justify-between gap-2 px-3 text-left text-sm hover:bg-muted', b.code === value && 'font-semibold text-primary')}>
                {b.name}
                {b.code === value ? <Check className="size-4" aria-hidden /> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
