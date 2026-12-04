import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

/** Pill chip: categories, sizes, filters. Always at least 44px tall to tap. */
export function Chip({ selected = false, className, type = 'button', ...props }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'tap inline-flex shrink-0 items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors',
        selected
          ? 'border-transparent bg-primary text-primary-foreground'
          : 'border-transparent bg-muted text-foreground hover:bg-border',
        className,
      )}
      {...props}
    />
  );
}
