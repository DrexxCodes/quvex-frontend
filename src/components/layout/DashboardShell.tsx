'use client';

import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { ADMIN_NAV, SELLER_NAV } from '@/constants/nav';
import type { NavItem } from '@/constants/nav';
import { cn } from '@/lib/cn';
import { SignOutButton } from '@/features/auth';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

function NavList({ items, collapsed, onNavigate }: { items: NavItem[]; collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {items.map(({ label, href, icon: Icon }) => {
        const root = items[0]?.href;
        const active = href === root ? pathname === href : pathname.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              title={collapsed ? label : undefined}
              className={cn(
                'tap flex items-center gap-3 rounded-card px-3 text-sm font-medium transition-colors',
                active ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                collapsed && 'justify-center px-0',
              )}
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              <span className={cn(collapsed && 'sr-only')}>{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Seller and admin chrome: collapsible left sidebar from md up, menu sheet on phones. */
const NAVS = { seller: SELLER_NAV, admin: ADMIN_NAV } as const;

/** `navKey` (not the items) crosses the server/client boundary because icon components are not serialisable. */
export function DashboardShell({ title, navKey, banner, children }: { title: string; navKey: keyof typeof NAVS; banner?: ReactNode; children: ReactNode }) {
  const nav = NAVS[navKey];
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-background">
      {banner}
      <div className="flex">
        <aside
          className={cn(
            'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-card p-3 transition-[width] duration-200 md:flex',
            collapsed ? 'w-[4.5rem]' : 'w-64',
          )}
        >
          <div className={cn('flex h-12 items-center', collapsed ? 'justify-center' : 'px-2')}>
            <Logo variant={collapsed ? 'mark' : 'wordmark'} />
          </div>
          <nav aria-label={title} className="mt-4 flex-1 overflow-y-auto">
            <NavList items={nav} collapsed={collapsed} />
          </nav>
          <Button
            variant="ghost"
            size="icon"
            className="self-end"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            {collapsed ? <PanelLeftOpen className="size-5" aria-hidden="true" /> : <PanelLeftClose className="size-5" aria-hidden="true" />}
          </Button>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="glass sticky top-0 z-30 border-x-0 border-t-0">
            <div className="flex h-16 items-center gap-2 px-4 sm:px-6">
              <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">
                <Menu className="size-5" aria-hidden="true" />
              </Button>
              <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
              <div className="ml-auto flex items-center gap-1">
                <ThemeToggle />
                <SignOutButton variant="ghost" iconOnly />
              </div>
            </div>
          </header>
          <main className="mx-auto w-full max-w-7xl p-4 sm:p-6">{children}</main>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen} title={title} size="sm">
        <nav aria-label={title}>
          <NavList items={nav} collapsed={false} onNavigate={() => setMenuOpen(false)} />
        </nav>
      </Sheet>
    </div>
  );
}
