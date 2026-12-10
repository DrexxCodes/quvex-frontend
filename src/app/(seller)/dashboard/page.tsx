import { getSessionContext } from '@/features/auth/server';
import { ProductCountTiles } from '@/features/product';
import { SellerDashboard } from '@/features/seller';

export const metadata = { title: 'Seller dashboard' };
export default async function Page() {
  const ctx = await getSessionContext();
  return (
    <SellerDashboard storeName={ctx?.business?.storeName ?? 'Your store'}>
      <ProductCountTiles />
    </SellerDashboard>
  );
}
