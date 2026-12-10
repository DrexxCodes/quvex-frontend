'use client';

import { Check, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/cn';
import type { Bank } from '../types';

/** Searchable bank list (Paystack's list). Type to narrow, tap to choose. */
export function BankPicker({ banks, value, onChange, loading }: { banks: Bank[]; value: string; onChange: (code: string) => void; loading?: boolean }) {
  const [q, setQ] = useState('');
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return needle ? banks.filter((b) => b.name.toLowerCase().includes(needle)) : banks;
  }, [banks, q]);
  const chosen = banks.find((b) => b.code === value);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input aria-label="Search banks" placeholder={chosen ? chosen.name : 'Search for your bank'} value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
      </div>
      <ul role="listbox" aria-label="Banks" className="max-h-48 overflow-y-auto rounded-card bg-soft">
        {loading ? <li className="px-3 py-3 text-sm text-muted-foreground">Loading banks…</li> : null}
        {!loading && !shown.length ? <li className="px-3 py-3 text-sm text-muted-foreground">No bank matches &ldquo;{q}&rdquo;.</li> : null}
        {shown.map((b) => (
          <li key={b.code} role="option" aria-selected={b.code === value}>
            <button type="button" onClick={() => { onChange(b.code); setQ(''); }} className={cn('flex min-h-11 w-full items-center justify-between gap-2 px-3 text-left text-sm hover:bg-muted', b.code === value && 'font-semibold text-primary')}>
              {b.name}
              {b.code === value ? <Check className="size-4" aria-hidden /> : null}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
