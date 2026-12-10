import { LodgePage } from '@/features/lodge';

export const metadata = { title: 'Lodge' };
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <LodgePage slug={slug} />;
}
