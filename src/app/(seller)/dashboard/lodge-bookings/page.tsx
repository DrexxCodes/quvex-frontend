import { BookingsList } from '@/features/lodge';

export const metadata = { title: 'Lodge bookings' };
export default function Page() {
  return <BookingsList mode="seller" hrefBase="/dashboard/lodge-bookings" />;
}
