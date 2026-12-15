import Link from 'next/link';
import { cn } from '@/lib/cn';
import { storePath } from '../lib/username';

export type StoreTab = 'products' | 'reviews';

const tab = 'tap inline-flex items-center justify-center rounded-full px-4 text-sm font-medium transition-colors';

/** Products | Reviews. Plain links, so each tab has its own address and works before any script loads. */
export function StoreTabs({ username, active, reviewCount }: { username: string; active: StoreTab; reviewCount: number }) {
  return (
    <nav aria-label="Store sections" className="flex gap-2">
      <Link href={storePath(username)} scroll={false} aria-current={active === 'products' ? 'page' : undefined} className={cn(tab, active === 'products' ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-border')}>Products</Link>
      <Link href={`${storePath(username)}?tab=reviews`} scroll={false} aria-current={active === 'reviews' ? 'page' : undefined} className={cn(tab, active === 'reviews' ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-border')}>
        Reviews{reviewCount > 0 ? <span className="ml-1.5 tabular-nums opacity-80">({reviewCount})</span> : null}
      </Link>
    </nav>
  );
}
