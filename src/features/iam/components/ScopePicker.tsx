'use client';

import { Switch } from '@/components/ui/Switch';
import { groupCatalog, toggleScope } from '../lib/scopes';
import type { CatalogItem } from '../types';

interface Props {
  catalog: readonly CatalogItem[];
  value: readonly string[];
  onChange: (next: string[]) => void;
  /** Scopes the person editing may not change (they do not hold them). */
  locked?: ReadonlySet<string>;
  disabled?: boolean;
}

/** Every scope as a switch, grouped by admin page. Turning an action on turns its View on; turning View off turns its actions off. */
export function ScopePicker({ catalog, value, onChange, locked, disabled }: Props) {
  const on = new Set(value);
  return (
    <div className="space-y-4">
      {groupCatalog(catalog).map(({ group, items }) => (
        <fieldset key={group} className="rounded-card border border-border/70 p-3 sm:p-4">
          <legend className="px-1 text-sm font-semibold">{group}</legend>
          <ul className="divide-y divide-border/50">
            {items.map((s) => {
              const off = disabled || locked?.has(s.scope);
              return (
                <li key={s.scope} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{s.label}</span>
                    <span className="block text-xs text-muted-foreground">{s.description}</span>
                  </span>
                  <Switch aria-label={`${group}: ${s.label}`} checked={on.has(s.scope)} disabled={Boolean(off)} onCheckedChange={(v) => onChange(toggleScope(catalog, value, s.scope, v))} />
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  );
}
