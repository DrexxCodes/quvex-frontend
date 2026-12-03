'use client';

import { PackageOpen, RefreshCw, Search, SlidersHorizontal, WifiOff, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { cn } from '@/lib/cn';
import { plural } from '@/lib/format';
import { useInView } from '@/hooks/use-in-view';
import { SORT_OPTIONS } from '../constants';
import { activeFilterCount, DEFAULT_FILTERS, toApiQuery, toPageQuery } from '../filters';
import { useProductPages } from '../hooks/use-product-pages';
import type { BrowseFilters, Category, ProductPage } from '../types';
import { ActiveFilters } from './ActiveFilters';
import { FilterSheet } from './FilterSheet';
import { ProductGrid, ProductGridSkeleton } from './ProductGrid';
import { StateCard } from './StateCard';

interface Props {
  /** The category being browsed. Null means site wide search. */
  category: Category | null;
  /** Shown as "search in" links on site wide search. */
  categories?: Category[];
  filters: BrowseFilters;
  /** First page rendered on the server. Null when the API could not be reached at render time. */
  initial: ProductPage | null;
}

/** Results area. Remounted (new key) whenever the query changes, so scroll state never leaks between searches. */
function Results({ baseQuery, initial, filtersActive, onClear }: { baseQuery: string; initial: ProductPage | null; filtersActive: boolean; onClear: () => void }) {
  const { items, status, hasMore, loaded, loadMore, retry } = useProductPages(baseQuery, initial);
  const sentinel = useInView<HTMLDivElement>(loadMore, hasMore && status === 'idle');

  if (loaded && !items.length) {
    return filtersActive ? (
      <StateCard icon={Search} title="Nothing matches those filters" body="Try a wider price range or remove a filter." action={<Button variant="outline" onClick={onClear}>Clear filters</Button>} />
    ) : (
      <StateCard icon={PackageOpen} title="No products here yet" body="Sellers are still listing. Check back soon." />
    );
  }

  return (
    <div className="space-y-6">
      {items.length ? <ProductGrid items={items} /> : <ProductGridSkeleton />}
      {status === 'loading' && items.length ? <ProductGridSkeleton count={5} /> : null}
      {status === 'error' ? (
        <StateCard icon={WifiOff} title="Could not load products" body="Check your connection and try again." action={<Button variant="outline" onClick={retry}><RefreshCw className="size-4" aria-hidden="true" />Try again</Button>} />
      ) : null}
      {hasMore ? <div ref={sentinel} aria-hidden="true" className="h-px" /> : null}
      {!hasMore && items.length > 20 ? <p className="py-4 text-center text-sm text-muted-foreground">You have seen everything here.</p> : null}
    </div>
  );
}

export function ProductBrowser({ category, categories, filters, initial }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(false);

  const go = (next: BrowseFilters) => {
    const qs = toPageQuery(next);
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  const change = (patch: Partial<BrowseFilters>) => go({ ...filters, ...patch });

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get('q') ?? '').trim();
    change({ q });
  };

  const baseQuery = toApiQuery(filters, category?.slug ?? null);
  const badge = activeFilterCount(filters);
  const filtersActive = badge > 0 || Boolean(filters.q) || Boolean(filters.sub);
  const subs = category?.subCategories.filter((s) => s.isActive) ?? [];

  return (
    <div className="space-y-4">
      <form onSubmit={onSearch} role="search" className="relative" key={filters.q}>
        <label htmlFor="browse-q" className="sr-only">
          Search {category ? `in ${category.name}` : 'products'}
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          id="browse-q"
          name="q"
          type="search"
          defaultValue={filters.q}
          maxLength={80}
          enterKeyHint="search"
          autoComplete="off"
          placeholder={category ? `Search in ${category.name}` : 'Search products'}
          className="h-12 w-full rounded-full border border-transparent bg-input pl-12 pr-12 text-base placeholder:text-muted-foreground/80 focus:border-ring focus:bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
        />
        {filters.q ? (
          <button type="button" onClick={() => change({ q: '' })} aria-label="Clear search" className="tap absolute right-1 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground">
            <X className="size-5" aria-hidden="true" />
          </button>
        ) : null}
      </form>

      {subs.length ? (
        <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="group" aria-label="Sub categories">
          <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
            <Chip selected={!filters.sub} onClick={() => change({ sub: null })}>
              All
            </Chip>
            {subs.map((s) => (
              <Chip key={s.id} selected={filters.sub === s.slug} onClick={() => change({ sub: filters.sub === s.slug ? null : s.slug })}>
                {s.name}
              </Chip>
            ))}
          </div>
        </div>
      ) : null}

      {!category && categories?.length ? (
        <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          <div className="flex w-max items-center gap-2 sm:w-auto sm:flex-wrap">
            <span className="text-sm text-muted-foreground">Search in</span>
            {categories.map((c) => (
              <Link key={c.id} href={`/categories/${c.slug}${filters.q ? `?q=${encodeURIComponent(filters.q)}` : ''}`} className="tap inline-flex shrink-0 items-center rounded-full border border-border bg-card px-4 text-sm font-medium hover:bg-muted">
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={() => setSheetOpen(true)} aria-haspopup="dialog">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filters
          {badge ? <span className="grid size-5 place-items-center rounded-full bg-primary text-xs text-primary-foreground">{badge}</span> : null}
        </Button>
        <label className="relative">
          <span className="sr-only">Sort by</span>
          <select
            value={filters.sort}
            onChange={(e) => change({ sort: e.target.value as BrowseFilters['sort'] })}
            className="tap h-11 appearance-none rounded-full border border-border bg-background pl-4 pr-9 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring/30"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">▾</span>
        </label>
        {category && !filtersActive ? (
          <p className="ml-auto text-sm text-muted-foreground" aria-live="polite">
            {plural(category.productCount, 'product')}
          </p>
        ) : null}
      </div>

      <ActiveFilters filters={filters} onChange={change} />

      <div className={cn('transition-opacity', pending && 'pointer-events-none opacity-50')} aria-busy={pending}>
        <Results key={baseQuery} baseQuery={baseQuery} initial={initial} filtersActive={filtersActive} onClear={() => go({ ...DEFAULT_FILTERS })} />
      </div>

      <FilterSheet open={sheetOpen} onOpenChange={setSheetOpen} filters={filters} onApply={go} />
    </div>
  );
}
