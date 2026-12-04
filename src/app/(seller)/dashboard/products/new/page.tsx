import { ProductForm } from '@/features/product';
import { getSessionContext } from '@/features/auth/server';

export const metadata = { title: 'Add product' };
export default async function Page() {
  const ctx = await getSessionContext();
  return <ProductForm storeStatus={ctx?.business?.status ?? null} blockPublishing={ctx?.business?.blockPublishing ?? false} />;
}
