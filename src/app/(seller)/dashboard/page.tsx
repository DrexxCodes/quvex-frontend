import { getSessionContext } from '@/features/auth/server';
import { ProductCountTiles } from '@/features/product';
import { SellerDashboard } from '@/features/seller';
import { AutoTour, storeSteps } from '@/features/tour';

export const metadata = { title: 'Seller dashboard' };
export default async function Page() {
  const ctx = await getSessionContext();
  return (
    <>
      <AutoTour id="store" steps={storeSteps()} auto="queued" />
      <SellerDashboard storeName={ctx?.business?.storeName ?? 'Your store'}>
        <ProductCountTiles />
      </SellerDashboard>
    </>
  );
}
