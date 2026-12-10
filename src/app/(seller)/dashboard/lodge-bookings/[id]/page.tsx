import { BookingScreen } from '@/features/lodge';

export const metadata = { title: 'Lodge booking' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingScreen id={id} backHref="/dashboard/lodge-bookings" backLabel="Lodge bookings" />;
}
