import type { SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** A plain select dressed like our inputs. The native list is the best picker on a phone. */
export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn('h-12 w-full rounded-2xl border border-transparent bg-input px-4 text-base text-foreground transition-colors focus:border-ring focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:opacity-60', className)}
    >
      {children}
    </select>
  );
}
