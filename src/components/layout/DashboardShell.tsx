'use client';

import { Clock, ExternalLink, Menu, PanelLeftClose, PanelLeftOpen, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { Avatar } from '@/components/avatars';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { ADMIN_SECTIONS, SELLER_SECTIONS } from '@/constants/nav';
import type { NavSection } from '@/constants/nav';
import { SignOutButton } from '@/features/auth';
import { ChatBell } from '@/features/chat';
import { NotificationBell } from '@/features/notifications';
import { TourButton } from '@/features/tour';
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

function NavList({ sections, homeHref, collapsed, onNavigate, storeHref }: { sections: NavSection[]; /** The first item of the full menu (Overview). It only matches its own address, even when filtering hid it. */ homeHref: string | undefined; collapsed: boolean; onNavigate?: () => void; storeHref?: string | null }) {
  const pathname = usePathname();
  const all = sections.flatMap((s) => s.items);
  // the longest matching href wins, so /dashboard/products does not also light up Overview
  const current = all.filter((i) => (i.href === homeHref ? pathname === i.href : pathname === i.href || pathname.startsWith(`${i.href}/`))).sort((a, b) => b.href.length - a.href.length)[0]?.href;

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
                    data-tour={`nav-${href.split('/').filter(Boolean).slice(1).join('-') || 'overview'}`}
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
      {storeHref ? (
        <ul>
          <li>
            <Link
              href={storeHref}
              data-tour="nav-view-store"
              target="_blank"
              rel="noopener"
              onClick={onNavigate}
              title={collapsed ? 'View my store' : undefined}
              className={cn('tap flex items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground', collapsed && 'justify-center px-0')}
            >
              <ExternalLink className="size-5 shrink-0" aria-hidden="true" />
              <span className={cn(collapsed && 'sr-only')}>View my store</span>
              <span className="sr-only">(opens in a new tab)</span>
            </Link>
          </li>
        </ul>
      ) : null}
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
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft">
          <Logo variant="mark" href={null} imgClassName="h-6" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Quvex admin</p>
          <p className="truncate text-xs text-muted-foreground">Platform control</p>
        </div>
      </div>
    );
  }
  return (
    <div data-tour="store-card" className="flex items-center gap-3 rounded-2xl border border-border bg-soft p-3">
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
    <div data-tour="status-card" className="rounded-2xl bg-primary-soft p-4 text-primary-soft-foreground">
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
  /** Admin area: the scopes the admin holds (from the IAM endpoint). Menu items whose scope is missing are hidden. */
  scopes?: string[];
  banner?: ReactNode;
  children: ReactNode;
}

/** Seller and admin chrome: white sidebar on a mint canvas, greeting header, collapsible from md up, menu sheet on phones. */
export function DashboardShell({ title, navKey, user, store = null, scopes, banner, children }: ShellProps) {
  const full = SECTIONS[navKey];
  const homeHref = full[0]?.items[0]?.href;
  const sections = useMemo(() => {
    if (!scopes) return full;
    const held = new Set(scopes);
    return full.map((s) => ({ ...s, items: s.items.filter((i) => !i.scope || held.has(i.scope)) })).filter((s) => s.items.length);
  }, [full, scopes]);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // sellers can open their public page in a new tab (admins have no store page)
  const storeHref = navKey === 'seller' && store ? `/seller/@${store.username}` : null;

  // overflow-clip on the root: anything poking out below the shell (popovers, hidden panels) must not make the page taller than the shell,
  // otherwise the sticky sidebar runs out of room and scrolls away at the bottom of the page. clip (unlike hidden) keeps sticky working.
  return (
    <div className="min-h-dvh overflow-clip bg-background">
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
          <nav aria-label={title} className={cn('flex-1 overflow-y-auto overflow-x-hidden overscroll-contain', collapsed && '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden')}>
            <NavList sections={sections} homeHref={homeHref} collapsed={collapsed} storeHref={storeHref} />
          </nav>
          {!collapsed && store ? <StatusCard store={store} /> : null}
        </aside>

        <div className="min-w-0 flex-1">
          <header className="glass sticky top-0 z-30 border-x-0 border-t-0">
            <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-3 px-4 sm:px-6">
              <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu" data-tour="menu-button">
                <Menu className="size-5" aria-hidden="true" />
              </Button>
              <Greeting name={user.name} />
              <div className="ml-auto flex items-center gap-2">
                {navKey === 'seller' ? <TourButton tour="store" page="/dashboard" iconOnly /> : null}
                <ThemeToggle />
                <span className="flex items-center gap-2" data-tour="alerts">
                  {navKey !== 'admin' ? <ChatBell /> : null}
                  <NotificationBell />
                </span>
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
            <NavList sections={sections} homeHref={homeHref} collapsed={false} onNavigate={() => setMenuOpen(false)} storeHref={storeHref} />
          </nav>
          {store ? <StatusCard store={store} /> : null}
        </div>
      </Sheet>
    </div>
  );
}
