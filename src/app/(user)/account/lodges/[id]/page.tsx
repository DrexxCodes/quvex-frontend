import { BookingScreen } from '@/features/lodge';

export const metadata = { title: 'Lodge booking', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingScreen id={id} backHref="/account/lodges" backLabel="My lodge bookings" />;
}
