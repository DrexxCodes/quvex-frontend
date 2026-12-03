import { WifiOff } from 'lucide-react';
import { CategoryGrid, StateCard } from '@/features/catalog';
import { loadCategories } from '@/features/catalog/server';

export const metadata = { title: 'Categories', description: 'Browse every category on Quvex.' };
export const revalidate = 30;

export default async function CategoriesPage() {
  const categories = await loadCategories();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Categories</h1>
        <p className="mt-1 text-muted-foreground">Pick a category to browse and filter inside it.</p>
      </div>
      {categories ? <CategoryGrid categories={categories} /> : <StateCard icon={WifiOff} title="Categories are unavailable" body="We could not reach the store right now. Refresh in a moment." />}
    </div>
  );
}
