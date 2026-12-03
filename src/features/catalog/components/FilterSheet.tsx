'use client';

import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Field, Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { CONDITION_OPTIONS, SORT_OPTIONS } from '../constants';
import { DEFAULT_FILTERS } from '../filters';
import type { BrowseFilters, ProductCondition } from '../types';

const parseNaira = (v: string): number | null => (/^\d{1,10}$/.test(v.trim()) ? Number(v.trim()) : null);

function FilterForm({ filters, onApply, onClose }: { filters: BrowseFilters; onApply: (f: BrowseFilters) => void; onClose: () => void }) {
  const [min, setMin] = useState(filters.minNaira?.toString() ?? '');
  const [max, setMax] = useState(filters.maxNaira?.toString() ?? '');
  const [condition, setCondition] = useState<ProductCondition[]>(filters.condition);
  const [inStock, setInStock] = useState(filters.inStock);
  const [sort, setSort] = useState(filters.sort);

  const minN = parseNaira(min);
  const maxN = parseNaira(max);
  const rangeError = minN !== null && maxN !== null && minN > maxN ? 'The minimum is above the maximum' : undefined;

  const toggle = (c: ProductCondition) => setCondition((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  const apply = () => {
    if (rangeError) return;
    onApply({ ...filters, minNaira: minN, maxNaira: maxN, condition, inStock, sort });
    onClose();
  };
  const clear = () => {
    onApply({ ...DEFAULT_FILTERS, q: filters.q, sub: filters.sub });
    onClose();
  };

  return (
    <>
      <div className="space-y-6 pb-2">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Sort by</legend>
          <div className="flex flex-wrap gap-2">
            {SORT_OPTIONS.map((o) => (
              <Chip key={o.value} selected={sort === o.value} onClick={() => setSort(o.value)}>
                {o.label}
              </Chip>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Price (₦)</legend>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Minimum" error={rangeError}>
              {({ id, describedBy, invalid }) => (
                <Input id={id} inputMode="numeric" placeholder="0" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ''))} aria-describedby={describedBy} aria-invalid={invalid || undefined} />
              )}
            </Field>
            <Field label="Maximum">
              {({ id }) => <Input id={id} inputMode="numeric" placeholder="No limit" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ''))} />}
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Condition</legend>
          <div className="flex flex-wrap gap-2">
            {CONDITION_OPTIONS.map((o) => (
              <Chip key={o.value} selected={condition.includes(o.value)} onClick={() => toggle(o.value)}>
                {o.label}
              </Chip>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-between gap-4 rounded-card bg-muted px-4 py-2">
          <span id="in-stock-label" className="text-sm font-medium">
            In stock only
          </span>
          <Switch checked={inStock} onCheckedChange={setInStock} aria-labelledby="in-stock-label" />
        </div>
      </div>

      <div className="sticky bottom-0 -mx-1 mt-4 flex gap-3 bg-background/90 px-1 pb-1 pt-3 backdrop-blur">
        <Button variant="outline" className="flex-1" onClick={clear}>
          Clear all
        </Button>
        <Button className="flex-1" onClick={apply} disabled={Boolean(rangeError)}>
          Show results
        </Button>
      </div>
    </>
  );
}

/** Filters live in a bottom sheet (also on large screens). A fresh draft is created each time it opens. */
export function FilterSheet({ open, onOpenChange, filters, onApply }: { open: boolean; onOpenChange: (o: boolean) => void; filters: BrowseFilters; onApply: (f: BrowseFilters) => void }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Filter and sort" size="md">
      {open ? <FilterForm filters={filters} onApply={onApply} onClose={() => onOpenChange(false)} /> : null}
    </Sheet>
  );
}
