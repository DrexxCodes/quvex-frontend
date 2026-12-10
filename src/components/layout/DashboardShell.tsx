'use client';

import { Clock, Menu, PanelLeftClose, PanelLeftOpen, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { Avatar } from '@/components/avatars';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { ADMIN_SECTIONS, SELLER_SECTIONS } from '@/constants/nav';
import type { NavSection } from '@/constants/nav';
import { SignOutButton } from '@/features/auth';
import { NotificationBell } from '@/features/notifications';
import { cn } from '@/lib/cn';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const SECTIONS = { seller: SELLER_SECTIONS, admin: ADMIN_SECTIONS } as const;

export interface ShellUser {
  name: string;
  email: string;
}
export interface ShellStore {
  name: string;
  username: string;
  logoUrl: string | null;
  status: 'pending' | 'active' | 'suspended' | 'banned';
}

function NavList({ sections, collapsed, onNavigate }: { sections: NavSection[]; collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const roots = new Set(sections.map((s) => s.items[0]?.href));
  const all = sections.flatMap((s) => s.items);
  // the longest matching href wins, so /dashboard/products does not also light up Overview
  const current = all.filter((i) => (roots.has(i.href) && i.href === all[0]?.href ? pathname === i.href : pathname === i.href || pathname.startsWith(`${i.href}/`))).sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <div className="space-y-5">
      {sections.map((section) => (
        <div key={section.heading}>
          <p className={cn('mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground', collapsed && 'sr-only')}>{section.heading}</p>
          <ul className="space-y-1">
            {section.items.map(({ label, href, icon: Icon }) => {
              const active = href === current;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    title={collapsed ? label : undefined}
                    className={cn(
                      'tap flex items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
                      active ? 'bg-primary-soft font-semibold text-primary-soft-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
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
        </div>
      ))}
    </div>
  );
}

/** "Good morning," in Africa/Lagos. Filled in after mount so server and browser markup always match. */
function Greeting({ name }: { name: string }) {
  const hello = useSyncExternalStore(
    () => () => {},
    () => {
      const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Africa/Lagos' }).format(new Date()));
      return hour < 12 ? 'Good morning,' : hour < 17 ? 'Good afternoon,' : 'Good evening,';
    },
    () => 'Welcome back,',
  );
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground sm:text-sm">{hello}</p>
      <p className="truncate text-base font-semibold tracking-tight sm:text-xl">{name}</p>
    </div>
  );
}

function StoreCard({ store, area }: { store: ShellStore | null; area: 'seller' | 'admin' }) {
  if (area === 'admin' || !store) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-soft p-3">
        <span className="grid size-10 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Quvex admin</p>
          <p className="truncate text-xs text-muted-foreground">Platform control</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-soft p-3">
      <Avatar seed={store.username} kind="seller" src={store.logoUrl} size={40} />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{store.name}</p>
        <p className="truncate text-xs text-muted-foreground">@{store.username}</p>
      </div>
    </div>
  );
}

const STATUS_COPY = {
  pending: { title: 'Awaiting approval', body: 'Save drafts now. You can publish once an admin approves your store.', icon: Clock },
  active: { title: 'Your store is live', body: 'Approved sellers can publish products straight away.', icon: ShieldCheck },
  suspended: { title: 'Store suspended', body: 'You can still receive orders, but you cannot withdraw.', icon: Clock },
  banned: { title: 'Store banned', body: 'Contact support.', icon: Clock },
} as const;

/** Bottom-of-sidebar card (the inspo's "upgrade your plan" slot): where the store stands. */
function StatusCard({ store }: { store: ShellStore }) {
  const { title, body, icon: Icon } = STATUS_COPY[store.status];
  return (
    <div className="rounded-2xl bg-primary-soft p-4 text-primary-soft-foreground">
      <span className="grid size-9 place-items-center rounded-full bg-card/70">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p className="mt-3 text-sm font-semibold">{title}</p>
      <p className="mt-1 text-xs leading-relaxed opacity-90">{body}</p>
    </div>
  );
}

interface ShellProps {
  title: string;
  /** `navKey` (not the items) crosses the server/client boundary because icon components are not serialisable. */
  navKey: keyof typeof SECTIONS;
  user: ShellUser;
  store?: ShellStore | null;
  banner?: ReactNode;
  children: ReactNode;
}

/** Seller and admin chrome: white sidebar on a mint canvas, greeting header, collapsible from md up, menu sheet on phones. */
export function DashboardShell({ title, navKey, user, store = null, banner, children }: ShellProps) {
  const sections = SECTIONS[navKey];
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-background">
      {banner}
      <div className="flex">
        <aside
          className={cn(
            'sticky top-0 hidden h-dvh shrink-0 flex-col gap-4 border-r border-border/70 bg-card p-3 transition-[width] duration-200 md:flex',
            collapsed ? 'w-[4.75rem]' : 'w-72',
          )}
        >
          <div className={cn('flex h-12 items-center justify-between', collapsed ? 'justify-center' : 'px-2')}>
            <Logo variant={collapsed ? 'mark' : 'wordmark'} />
            {collapsed ? null : (
              <Button variant="ghost" size="icon" onClick={() => setCollapsed(true)} aria-label="Collapse sidebar" aria-expanded>
                <PanelLeftClose className="size-5" aria-hidden="true" />
              </Button>
            )}
          </div>
          {collapsed ? (
            <Button variant="ghost" size="icon" className="self-center" onClick={() => setCollapsed(false)} aria-label="Expand sidebar" aria-expanded={false}>
              <PanelLeftOpen className="size-5" aria-hidden="true" />
            </Button>
          ) : (
            <StoreCard store={store} area={navKey} />
          )}
          <nav aria-label={title} className="flex-1 overflow-y-auto">
            <NavList sections={sections} collapsed={collapsed} />
          </nav>
          {!collapsed && store ? <StatusCard store={store} /> : null}
        </aside>

        <div className="min-w-0 flex-1">
          <header className="glass sticky top-0 z-30 border-x-0 border-t-0">
            <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-3 px-4 sm:px-6">
              <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">
                <Menu className="size-5" aria-hidden="true" />
              </Button>
              <Greeting name={user.name} />
              <div className="ml-auto flex items-center gap-2">
                <ThemeToggle />
                <NotificationBell />
                <Link href="/account" className="tap hidden items-center gap-3 rounded-full bg-card py-1.5 pl-1.5 pr-4 shadow-card sm:flex" aria-label="Your account">
                  <Avatar seed={user.email} size={36} />
                  <span className="min-w-0 text-left">
                    <span className="block max-w-40 truncate text-sm font-semibold leading-tight">{user.name}</span>
                    <span className="block max-w-40 truncate text-xs leading-tight text-muted-foreground">{user.email}</span>
                  </span>
                </Link>
                <SignOutButton variant="ghost" iconOnly />
              </div>
            </div>
          </header>
          <main className="mx-auto w-full max-w-7xl p-4 pb-24 sm:p-6">{children}</main>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen} title={title} size="sm">
        <div className="space-y-4 pb-2">
          <StoreCard store={store} area={navKey} />
          <nav aria-label={title}>
            <NavList sections={sections} collapsed={false} onNavigate={() => setMenuOpen(false)} />
          </nav>
          {store ? <StatusCard store={store} /> : null}
        </div>
      </Sheet>
    </div>
  );
}
