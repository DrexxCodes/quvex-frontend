'use client';

import { Lock } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { ADMIN_SECTIONS } from '@/constants/nav';
import { scopeForPath } from '../lib/scopes';
import { useScopes } from './ScopeProvider';

const ENTRIES = ADMIN_SECTIONS.flatMap((s) => s.items);

/**
 * Shows the page only when the admin holds the scope the page needs. Otherwise: a short "no access" card with links to the pages they can open.
 * (The backend refuses the data anyway; this just stops a locked page from showing errors.)
 */
export function ScopeGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { scopes } = useScopes();
  const need = scopeForPath(pathname, ENTRIES);
  if (!need || scopes.has(need)) return children;

  const open = ENTRIES.filter((e) => e.scope && scopes.has(e.scope));
  return (
    <Card className="mx-auto mt-6 max-w-xl space-y-4 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-muted-foreground"><Lock className="size-6" aria-hidden="true" /></span>
      <div>
        <h1 className="text-xl font-semibold tracking-tight">You do not have access to this page</h1>
        <p className="mt-1 text-sm text-muted-foreground">Ask a super admin to switch it on for you.</p>
      </div>
      {open.length ? (
        <ul className="flex flex-wrap justify-center gap-2" aria-label="Pages you can open">
          {open.map((e) => (
            <li key={e.href}>
              <Link href={e.href} className="tap inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 text-sm font-medium text-primary-soft-foreground">
                <e.icon className="size-4" aria-hidden="true" />{e.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}
