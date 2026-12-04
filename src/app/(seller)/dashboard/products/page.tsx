import { ProductList } from '@/features/product';

export const metadata = { title: 'Products' };
export default async function Page({ searchParams }: { searchParams: Promise<{ published?: string; submitted?: string }> }) {
  const sp = await searchParams;
  return <ProductList published={sp.published === '1'} submitted={sp.submitted === '1'} />;
}
