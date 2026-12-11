import { LayoutGrid } from 'lucide-react';
import { CategoryCard } from './CategoryCard';
import type { Category } from '../types';
import { StateCard } from './StateCard';

/** Categories in one horizontal, swipeable row (snaps to each card). Bleeds to the screen edge on phones so the next card peeks in. */
export function CategoryRow({ categories, limit }: { categories: Category[]; limit?: number }) {
  const shown = limit ? categories.slice(0, limit) : categories;
  if (!shown.length) {
    return <StateCard icon={LayoutGrid} title="No categories yet" body="Categories appear here as soon as the store admin adds them." />;
  }
  return (
    <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 sm:mx-0 sm:px-0">
      {shown.map((c, i) => (
        <li key={c.id} className="w-[15.5rem] shrink-0 snap-start sm:w-72">
          <CategoryCard category={c} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
