import { notFound } from 'next/navigation';
import { EditProduct } from '@/features/product/components/EditProduct';
import { getSessionContext } from '@/features/auth/server';

export const metadata = { title: 'Edit product' };
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ reference?: string | string[] }> }) {
  const { id } = await params;
  const { reference } = await searchParams;
  const ref = typeof reference === 'string' && /^upl_[a-z0-9]{6,64}$/i.test(reference) ? reference : null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const ctx = await getSessionContext();
  return <EditProduct id={id} storeStatus={ctx?.business?.status ?? null} blockPublishing={ctx?.business?.blockPublishing ?? false} returnReference={ref} />;
}
