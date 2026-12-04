import { SellerOverview } from '@/features/product';
import { getSessionContext } from '@/features/auth/server';

export const metadata = { title: 'Seller dashboard' };
export default async function Page() {
  const ctx = await getSessionContext();
  return <SellerOverview storeName={ctx?.business?.storeName ?? 'Your store'} />;
}
