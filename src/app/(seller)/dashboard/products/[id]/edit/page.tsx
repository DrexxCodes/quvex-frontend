import { notFound } from 'next/navigation';
import { EditProduct } from '@/features/product/components/EditProduct';
import { getSessionContext } from '@/features/auth/server';

export const metadata = { title: 'Edit product' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const ctx = await getSessionContext();
  return <EditProduct id={id} storeStatus={ctx?.business?.status ?? null} blockPublishing={ctx?.business?.blockPublishing ?? false} />;
}
