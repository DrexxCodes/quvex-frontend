import { WifiOff } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StateCard } from '@/features/catalog';
import { StoreReviews } from '@/features/reviews';
import { loadStoreReviews } from '@/features/reviews/server';
import { STORE_SORTS, StoreHeader, StoreProducts, StoreTabs, parseStoreParam } from '@/features/seller';
import type { StoreSort } from '@/features/seller';
import { loadStore, loadStoreFirstPage } from '@/features/seller/server';

type Props = { params: Promise<{ username: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const first = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] : v) ?? '';
const parseSort = (v: string): StoreSort => STORE_SORTS.find((s) => s.value === v)?.value ?? 'new';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const username = parseStoreParam((await params).username);
  if (!username) return { title: 'Store not found' };
  const r = await loadStore(username);
  if (r.status !== 'ok') return { title: 'Store' };
  const s = r.seller;
  return {
    title: s.storeName,
    description: s.bio?.slice(0, 160) ?? `Shop ${s.storeName} (@${s.username}) on Quvex.`,
    alternates: { canonical: `/seller/@${s.username}` },
    ...(s.logoUrl ? { openGraph: { images: [s.logoUrl] } } : {}),
  };
}

export default async function StorePage({ params, searchParams }: Props) {
  const username = parseStoreParam((await params).username);
  if (!username) notFound();
  const result = await loadStore(username);
  if (result.status === 'missing') notFound();
  if (result.status === 'failed') return <StateCard icon={WifiOff} title="This store is unavailable" body="We could not reach Quvex right now. Refresh in a moment." />;

  const sp = await searchParams;
  const sort = parseSort(first(sp.sort));
  const q = first(sp.q).trim().slice(0, 80);
  const tab = first(sp.tab) === 'reviews' ? 'reviews' : 'products';
  const { seller } = result;
  const reviewsPage = tab === 'reviews' ? await loadStoreReviews(username) : null;
  const initial = tab === 'products' ? await loadStoreFirstPage(username, sort, q) : null;

  return (
    <div className="space-y-5">
      <StoreHeader seller={seller} />
      <StoreTabs username={seller.username} active={tab} reviewCount={seller.rating?.count ?? 0} />
      {tab === 'reviews' ? <StoreReviews username={seller.username} initial={reviewsPage} /> : <StoreProducts username={seller.username} storeName={seller.storeName} sort={sort} q={q} initial={initial} />}
    </div>
  );
}
