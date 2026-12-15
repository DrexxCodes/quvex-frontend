import { CheckoutScreen } from '@/features/checkout';

export const metadata = { title: 'Checkout' };

/** `?now=1` is a Buy now purchase: one product, outside the store basket. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return <CheckoutScreen direct={sp.now === '1'} />;
}
