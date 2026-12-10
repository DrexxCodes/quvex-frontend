'use client';

import { useId, useMemo } from 'react';
import { useLocations } from '../hooks';
import { chainOf, childrenOf } from '../lib';
import type { LocationKind } from '../types';
import { Select } from './Select';

type Level = 'state' | 'institution' | 'campus' | 'zone';

/**
 * Picks a place from the managed hierarchy.
 *  - zone   : State > School > Campus > Lodge zone (lodges and roommate posts)
 *  - campus : State > School > Campus (filters)
 *  - home   : one list of city hubs, states and campuses (the Alumni / NYSC location)
 *
 * `value` is the deepest place chosen so far, and `onChange(id, complete)` says whether that is the level this picker is for.
 * Changing a level drops everything below it, so an old zone can never stay selected under a new campus.
 */
export function LocationPicker({ mode, value, onChange, disabled = false }: { mode: 'zone' | 'campus' | 'home'; value: string; onChange: (id: string, complete: boolean) => void; disabled?: boolean }) {
  const { all, loading, error } = useLocations();
  const base = useId();
  const chain = useMemo(() => (value ? chainOf(all, value) : []), [all, value]);

  if (error) return <p role="alert" className="text-sm text-danger">Could not load places. {error}</p>;

  if (mode === 'home') {
    const group = (kind: LocationKind, label: string) => {
      const items = all.filter((l) => l.kind === kind);
      return items.length ? <optgroup label={label}>{items.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</optgroup> : null;
    };
    return (
      <Select aria-label="Where are you now?" value={value} disabled={disabled || loading} onChange={(e) => onChange(e.target.value, Boolean(e.target.value))}>
        <option value="">{loading ? 'Loading...' : 'Choose a place'}</option>
        {group('hub', 'City hubs')}{group('state', 'States')}{group('campus', 'Campuses')}
      </Select>
    );
  }

  const levels: Array<{ kind: Level; label: string }> = [
    { kind: 'state', label: 'State' }, { kind: 'institution', label: 'School' }, { kind: 'campus', label: 'Campus' },
    ...(mode === 'zone' ? [{ kind: 'zone' as const, label: 'Lodge zone' }] : []),
  ];
  const leaf = levels[levels.length - 1]!.kind;
  const picked = (kind: Level) => chain.find((c) => c.kind === kind)?.id ?? '';

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {levels.map((lv, i) => {
        const parentId = i === 0 ? null : picked(levels[i - 1]!.kind) || null;
        const options = i === 0 ? childrenOf(all, null, 'state') : parentId ? childrenOf(all, parentId, lv.kind) : [];
        return (
          <div key={lv.kind} className="space-y-1.5">
            <label htmlFor={`${base}-${lv.kind}`} className="text-sm font-medium">{lv.label}</label>
            <Select
              id={`${base}-${lv.kind}`}
              value={picked(lv.kind)}
              disabled={disabled || loading || (i > 0 && !parentId)}
              onChange={(e) => {
                const id = e.target.value;
                // clearing a level falls back to the level above it
                onChange(id || parentId || '', Boolean(id) && lv.kind === leaf);
              }}
            >
              <option value="">{loading ? 'Loading...' : `Choose ${lv.label.toLowerCase()}`}</option>
              {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </Select>
          </div>
        );
      })}
    </div>
  );
}
