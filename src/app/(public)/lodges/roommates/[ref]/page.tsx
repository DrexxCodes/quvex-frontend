import { RoommatePage } from '@/features/roommates';

export const metadata = { title: 'Roommate post' };
export default async function Page({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  return <RoommatePage reference={ref} />;
}
