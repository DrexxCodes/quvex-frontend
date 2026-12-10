import { RoommateEditor } from '@/features/roommates';

export const metadata = { title: 'Edit roommate post', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RoommateEditor id={id} />;
}
