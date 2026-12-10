import { LodgeEditor } from '@/features/lodge';

export const metadata = { title: 'Edit lodge' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LodgeEditor id={id} />;
}
