import { ProductBrowser, parseFilters } from '@/features/catalog';
import { loadCategories, loadFirstPage } from '@/features/catalog/server';

export const metadata = { title: 'Search', robots: { index: false } };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Site wide search. Category pages are the main way to browse, this is the "I know what I want" door. */
export default async function SearchPage({ searchParams }: Props) {
  const filters = { ...parseFilters(await searchParams), sub: null };
  const [initial, categories] = await Promise.all([loadFirstPage(filters, null), loadCategories()]);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{filters.q ? `Results for “${filters.q}”` : 'Search'}</h1>
      <ProductBrowser category={null} categories={categories ?? []} filters={filters} initial={initial} />
    </div>
  );
}
