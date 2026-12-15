'use client';

import { PackageOpen, RefreshCw, Search, WifiOff, X } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useTransition } from 'react';
import type { FormEvent } from 'react';
import { ProductGrid, ProductGridSkeleton, StateCard } from '@/features/catalog';
import { useProductPages } from '@/features/catalog/hooks/use-product-pages';
import type { ProductPage } from '@/features/catalog';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { useInView } from '@/hooks/use-in-view';
import { sellerPublicApi } from '../api';
import { STORE_PAGE_SIZE, STORE_SORTS } from '../constants';
import type { StoreSort } from '../constants';

interface Props {
  username: string;
  storeName: string;
  sort: StoreSort;
  q: string;
  /** First 20, rendered on the server. Null when the API could not be reached then. */
  initial: ProductPage | null;
}

function Results({ username, query, initial, searching }: { username: string; query: string; initial: ProductPage | null; searching: boolean }) {
  const fetcher = useCallback((qs: string) => sellerPublicApi.products(username, qs), [username]);
  const { items, status, hasMore, loaded, loadMore, retry } = useProductPages(query, initial, fetcher);
  const sentinel = useInView<HTMLDivElement>(loadMore, hasMore && status === 'idle');

  if (loaded && !items.length) {
    return searching ? <StateCard icon={Search} title="Nothing matches that search" body="Try a different word." /> : <StateCard icon={PackageOpen} title="No products yet" body="This store has nothing listed right now." />;
  }
  return (
    <div className="space-y-6">
      {items.length ? (
        // content-visibility keeps off-screen cards from costing layout and paint, which is what keeps long stores smooth.
        <div className="[&_li]:[contain-intrinsic-size:auto_280px] [&_li]:[content-visibility:auto]"><ProductGrid items={items} canAdd /></div>
      ) : (
        <ProductGridSkeleton />
      )}
      {status === 'loading' && items.length ? <ProductGridSkeleton count={5} /> : null}
      {status === 'error' ? <StateCard icon={WifiOff} title="Could not load products" body="Check your connection and try again." action={<Button variant="outline" onClick={retry}><RefreshCw className="size-4" aria-hidden="true" />Try again</Button>} /> : null}
      {hasMore ? <div ref={sentinel} aria-hidden="true" className="h-px" /> : null}
      {!hasMore && items.length ? <p className="py-4 text-center text-sm text-muted-foreground" role="status">You have seen all {items.length} {items.length === 1 ? 'product' : 'products'} from this store.</p> : null}
    </div>
  );
}

export function StoreProducts({ username, storeName, sort, q, initial }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const go = (next: { sort: StoreSort; q: string }) => {
    const p = new URLSearchParams();
    if (next.sort !== 'new') p.set('sort', next.sort);
    if (next.q) p.set('q', next.q);
    const qs = p.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    go({ sort, q: String(new FormData(e.currentTarget).get('q') ?? '').trim() });
  };

  const query = new URLSearchParams({ sort, limit: String(STORE_PAGE_SIZE), ...(q ? { q } : {}) }).toString();

  return (
    <section aria-label={`Products from ${storeName}`} className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <form onSubmit={onSearch} role="search" key={q} className="relative flex-1">
          <label htmlFor="store-q" className="sr-only">Search {storeName}</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input id="store-q" name="q" type="search" defaultValue={q} maxLength={80} enterKeyHint="search" autoComplete="off" placeholder={`Search ${storeName}`} className="h-12 w-full rounded-full border border-transparent bg-input pl-12 pr-12 text-base placeholder:text-muted-foreground/80 focus:border-ring focus:bg-background focus:outline-none focus:ring-2 focus:ring-ring/30" />
          {q ? (
            <button type="button" onClick={() => go({ sort, q: '' })} aria-label="Clear search" className="tap absolute right-1 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"><X className="size-5" aria-hidden="true" /></button>
          ) : null}
        </form>
        <label className="relative">
          <span className="sr-only">Sort by</span>
          <select value={sort} onChange={(e) => go({ sort: e.target.value as StoreSort, q })} className="tap h-12 w-full appearance-none rounded-full border border-border bg-background pl-4 pr-9 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring/30 sm:w-auto">
            {STORE_SORTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">▾</span>
        </label>
      </div>
      <div className={cn('transition-opacity', pending && 'pointer-events-none opacity-50')} aria-busy={pending}>
        <Results key={query} username={username} query={query} initial={initial} searching={Boolean(q)} />
      </div>
    </section>
  );
}
