'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BOTTOM_NAV } from '@/constants/nav';
import { cn } from '@/lib/cn';

/** Floating glass nav, mobile only (hidden from md up where the top bar takes over). */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Primary"
      data-tour="bottom-nav"
      className="glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 rounded-full shadow-float md:hidden"
    >
      <ul className="flex items-stretch justify-between px-2">
        {BOTTOM_NAV.map(({ label, href, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'tap relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium transition-colors',
                  active ? 'font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span aria-hidden="true" className={cn('absolute top-1.5 size-1 rounded-full bg-primary transition-opacity', active ? 'opacity-100' : 'opacity-0')} />
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
