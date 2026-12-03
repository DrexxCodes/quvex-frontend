'use client';

import { cn } from '@/lib/cn';
import { CATEGORY_ICONS } from '../../constants';

/** Radio-style grid of the icons an admin may choose. Selecting the chosen one again clears it. */
export function IconPicker({ value, onChange }: { value: string; onChange: (key: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Icon" className="grid grid-cols-6 gap-2 sm:grid-cols-8">
      {Object.entries(CATEGORY_ICONS).map(([key, { icon: Icon, label }]) => {
        const selected = value === key;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            title={label}
            onClick={() => onChange(selected ? '' : key)}
            className={cn(
              'tap grid place-items-center rounded-2xl border transition-colors',
              selected ? 'border-transparent bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-muted',
            )}
          >
            <Icon className="size-5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
