'use client';

import { X } from 'lucide-react';
import { formatNaira } from '@/lib/format';
import { CONDITION_OPTIONS } from '../constants';
import type { BrowseFilters } from '../types';

interface Pill {
  key: string;
  label: string;
  clear: Partial<BrowseFilters>;
}

/** Removable pills for what is currently filtering the list, so a shopper never wonders why results are missing. */
export function ActiveFilters({ filters, onChange }: { filters: BrowseFilters; onChange: (patch: Partial<BrowseFilters>) => void }) {
  const pills: Pill[] = [];
  if (filters.q) pills.push({ key: 'q', label: `“${filters.q}”`, clear: { q: '' } });
  if (filters.minNaira !== null || filters.maxNaira !== null) {
    const lo = filters.minNaira !== null ? formatNaira(filters.minNaira * 100) : 'Any';
    const hi = filters.maxNaira !== null ? formatNaira(filters.maxNaira * 100) : 'Any';
    pills.push({ key: 'price', label: `${lo} to ${hi}`, clear: { minNaira: null, maxNaira: null } });
  }
  for (const c of filters.condition) {
    pills.push({ key: `c-${c}`, label: CONDITION_OPTIONS.find((o) => o.value === c)?.label ?? c, clear: { condition: filters.condition.filter((x) => x !== c) } });
  }
  if (filters.inStock) pills.push({ key: 'stock', label: 'In stock', clear: { inStock: false } });
  if (!pills.length) return null;

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Active filters">
      {pills.map((p) => (
        <li key={p.key}>
          <button
            type="button"
            onClick={() => onChange(p.clear)}
            className="tap inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3.5 text-sm font-medium text-primary-soft-foreground hover:brightness-95"
          >
            {p.label}
            <X className="size-3.5" aria-hidden="true" />
            <span className="sr-only">Remove filter</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
