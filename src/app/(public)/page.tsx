import { ArrowRight, Search } from 'lucide-react';
import Link from 'next/link';
import { CategoryRow, ProductGrid } from '@/features/catalog';
import { loadCategories, loadRecentProducts } from '@/features/catalog/server';
import { isProd } from '@/lib/env';

export const revalidate = 30;

export default async function HomePage() {
  const [categories, recent] = await Promise.all([loadCategories(), loadRecentProducts()]);
  return (
    <div className="space-y-10">
      <section aria-label="Search" className="space-y-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Shop trusted sellers</h1>
          <p className="mt-1 text-muted-foreground">Quality · Verified · Exchange</p>
        </div>
        <form action="/search" role="search" className="flex items-center gap-2 rounded-full bg-card p-2 shadow-card">
          <label htmlFor="home-q" className="sr-only">Search products</label>
          <Search className="ml-3 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input id="home-q" name="q" type="search" maxLength={80} autoComplete="off" enterKeyHint="search" placeholder="Search products" className="h-11 min-w-0 flex-1 bg-transparent text-base placeholder:text-muted-foreground/80 focus:outline-none" />
          <button type="submit" className="tap inline-flex items-center gap-2 rounded-full bg-navy px-5 text-sm font-medium text-white hover:bg-navy/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary-hover dark:hover:text-primary-foreground">Search</button>
        </form>
        {categories?.length ? (
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Popular categories">
            <div className="flex w-max gap-2">
              {categories.slice(0, 8).map((c) => (
                <Link key={c.id} href={`/categories/${c.slug}`} className="tap inline-flex shrink-0 items-center rounded-full bg-muted px-4 text-sm font-medium transition-colors hover:bg-primary-soft">
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="relative overflow-hidden rounded-hero bg-linear-to-br from-[#064e3b] via-[#065f46] to-navy px-6 py-12 text-white sm:px-12 sm:py-16">
        <span aria-hidden="true" className="absolute -right-16 -top-20 size-72 rounded-full bg-emerald-400/20 blur-2xl" />
        <span aria-hidden="true" className="absolute -bottom-24 right-24 size-56 rounded-full bg-emerald-300/10 blur-2xl" />
        <div className="relative">
          <p className="text-sm font-medium text-emerald-300">Quality · Verified · Exchange</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">A marketplace you can trust, built for all.</h2>
          <p className="mt-4 max-w-xl text-base text-slate-300">Browse by category, filter inside it, and shop sellers you can check, check for lodges or roommate spaces</p>
          <Link href="/categories" className="tap mt-8 inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 text-sm font-semibold text-[#04281d] hover:bg-emerald-300">
            Browse categories <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {!isProd ? (
            <Link href="/design" className="tap ml-3 mt-8 inline-flex items-center gap-2 rounded-full bg-white/15 px-6 text-sm font-medium text-white hover:bg-white/25">
              Design system
            </Link>
          ) : null}
        </div>
      </section>

      {categories?.length ? (
        <section aria-labelledby="shop-by-category" className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <h2 id="shop-by-category" className="text-xl font-semibold tracking-tight">Shop by category</h2>
            <Link href="/categories" className="text-sm font-medium text-primary hover:underline">See all</Link>
          </div>
          <CategoryRow categories={categories} limit={12} />
        </section>
      ) : null}

      {recent?.length ? (
        <section aria-labelledby="recently-added" className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <h2 id="recently-added" className="text-xl font-semibold tracking-tight">Recently added</h2>
            <Link href="/search" className="text-sm font-medium text-primary hover:underline">See all</Link>
          </div>
          <ProductGrid items={recent} />
        </section>
      ) : null}
    </div>
  );
}
