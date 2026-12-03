import { LayoutGrid } from 'lucide-react';
import { CategoryCard } from './CategoryCard';
import type { Category } from '../types';
import { StateCard } from './StateCard';

export function CategoryGrid({ categories, limit }: { categories: Category[]; limit?: number }) {
  const shown = limit ? categories.slice(0, limit) : categories;
  if (!shown.length) {
    return <StateCard icon={LayoutGrid} title="No categories yet" body="Categories appear here as soon as the store admin adds them." />;
  }
  return (
    <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {shown.map((c, i) => (
        <li key={c.id}>
          <CategoryCard category={c} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
