import { WifiOff } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StateCard } from '@/features/catalog';
import { ProductPage } from '@/features/product/public';
import { loadProduct } from '@/features/product/public/server';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await loadProduct((await params).id);
  if (r.status !== 'ok') return { title: 'Product' };
  const { product } = r;
  return {
    title: product.title,
    description: `${product.title} from ${product.seller.storeName} on Quvex.`,
    ...(product.coverUrl ? { openGraph: { images: [product.coverUrl] } } : {}),
  };
}

export default async function Page({ params }: Props) {
  const r = await loadProduct((await params).id);
  if (r.status === 'missing') notFound();
  if (r.status === 'failed') return <StateCard icon={WifiOff} title="This product is unavailable" body="We could not reach the store right now. Refresh in a moment." />;
  return <ProductPage product={r.product} />;
}
