import { WifiOff } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductBrowser, StateCard, parseFilters } from '@/features/catalog';
import { loadCategory, loadFirstPage } from '@/features/catalog/server';
import { CategoryIcon } from '@/features/catalog';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await loadCategory(slug);
  if (result.status !== 'ok') return { title: 'Category' };
  const { category } = result;
  return { title: category.name, description: category.description ?? `Shop ${category.name} from trusted sellers on Quvex.` };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const result = await loadCategory(slug);
  if (result.status === 'missing') notFound();
  if (result.status === 'failed') {
    return <StateCard icon={WifiOff} title="This category is unavailable" body="We could not reach the store right now. Refresh in a moment." />;
  }

  const { category } = result;
  const filters = parseFilters(await searchParams);
  const initial = await loadFirstPage(filters, category.slug);

  return (
    <div className="space-y-5">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/categories" className="hover:text-foreground">Categories</Link>
        <ChevronRight className="size-4" aria-hidden="true" />
        <span aria-current="page" className="text-foreground">{category.name}</span>
      </nav>
      <header className="flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary-soft-foreground">
          <CategoryIcon name={category.icon} className="size-6" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{category.name}</h1>
          {category.description ? <p className="text-sm text-muted-foreground">{category.description}</p> : null}
        </div>
      </header>
      <ProductBrowser category={category} filters={filters} initial={initial} />
    </div>
  );
}
