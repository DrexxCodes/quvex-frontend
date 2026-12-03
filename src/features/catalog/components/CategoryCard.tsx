import Image from 'next/image';
import Link from 'next/link';
import { plural } from '@/lib/format';
import type { Category } from '../types';
import { CategoryIcon } from './CategoryIcon';

/** One category tile. The product count is the stored field on the category: no counting query anywhere. */
export function CategoryCard({ category, priority = false }: { category: Category; priority?: boolean }) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex items-center gap-3 rounded-card border border-border bg-card p-3 shadow-card transition-colors hover:border-primary/40 hover:bg-primary-soft/40 sm:p-4"
    >
      <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary-soft text-primary-soft-foreground">
        {category.imageUrl ? (
          <Image src={category.imageUrl} alt="" fill sizes="56px" priority={priority} className="object-cover" />
        ) : (
          <CategoryIcon name={category.icon} className="size-6" />
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold tracking-tight sm:text-base">{category.name}</span>
        <span className="block text-xs text-muted-foreground sm:text-sm">{plural(category.productCount, 'product')}</span>
      </span>
    </Link>
  );
}
