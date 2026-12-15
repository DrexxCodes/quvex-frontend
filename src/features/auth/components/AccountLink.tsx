import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

/** One tappable row on the account page (icon, label, optional hint, arrow). */
export function AccountLink({ href, icon, label, hint, dashed, tourId }: { href: string; icon: ReactNode; label: string; hint?: string; dashed?: boolean; /** The guided tour's `data-tour` name for this row. */ tourId?: string }) {
  return (
    <Link
      href={href}
      data-tour={tourId}
      className={`tap flex items-center justify-between gap-3 rounded-card border bg-card p-5 font-medium ${dashed ? 'border-dashed border-border bg-transparent' : 'border-border'}`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className="shrink-0 text-muted-foreground">{icon}</span>
        <span className="min-w-0">
          <span className="block truncate">{label}</span>
          {hint ? <span className="block truncate text-sm font-normal text-muted-foreground">{hint}</span> : null}
        </span>
      </span>
      <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}
