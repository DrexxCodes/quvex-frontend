import { Suspense } from 'react';
import { SellerOrders } from '@/features/orders';

export const metadata = { title: 'Orders' };
export default function Page() {
  return (
    <Suspense>
      <SellerOrders />
    </Suspense>
  );
}
