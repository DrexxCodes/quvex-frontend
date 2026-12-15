import type { ProductCardData } from '../types';
import { ProductCard } from './ProductCard';

export function ProductGrid({ items, canAdd = false }: { items: ProductCardData[]; canAdd?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < 4} canAdd={canAdd} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <ul aria-hidden="true" className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-[1.5rem] border border-border/60 bg-card p-2">
          <div className="aspect-square animate-pulse rounded-[1.1rem] bg-muted" />
          <div className="space-y-2 px-2 pb-2 pt-3">
            <div className="h-3.5 w-4/5 animate-pulse rounded bg-muted" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
          </div>
        </li>
      ))}
    </ul>
  );
}
