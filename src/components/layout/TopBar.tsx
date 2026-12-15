import Link from 'next/link';
import { CartButton } from '@/features/cart';
import { HeaderAuth } from '@/features/auth';
import { ChatBell } from '@/features/chat';
import { NotificationBell } from '@/features/notifications';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const links = [
  { label: 'Categories', href: '/categories' },
  { label: 'Lodges', href: '/lodges' },
];

/** Sticky glass header. Desktop shows links; mobile relies on the bottom nav. */
export function TopBar() {
  return (
    <header className="glass sticky top-0 z-30 border-x-0 border-t-0">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" data-tour="main-nav" className="ml-4 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="tap inline-flex items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1" data-tour="topbar-actions">
          <ThemeToggle />
          <CartButton />
          <ChatBell />
          <NotificationBell />
          <HeaderAuth />
        </div>
      </div>
    </header>
  );
}
