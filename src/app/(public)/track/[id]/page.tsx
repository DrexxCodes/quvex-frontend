import { TrackScreen } from '@/features/orders';

export const metadata = { title: 'Track order', robots: { index: false } };
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ token?: string }> }) {
  const [{ id }, { token }] = await Promise.all([params, searchParams]);
  return <TrackScreen checkoutId={id} linkToken={token ?? null} />;
}
