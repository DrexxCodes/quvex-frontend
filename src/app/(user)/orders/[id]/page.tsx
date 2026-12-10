import { BuyerOrderScreen } from '@/features/orders';

export const metadata = { title: 'Order', robots: { index: false } };
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ token?: string }> }) {
  const [{ id }, { token }] = await Promise.all([params, searchParams]);
  return <BuyerOrderScreen id={id} orderToken={token ?? null} />;
}
