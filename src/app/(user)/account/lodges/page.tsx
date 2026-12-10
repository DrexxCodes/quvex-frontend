import { BookingsList } from '@/features/lodge';

export const metadata = { title: 'My lodge bookings', robots: { index: false } };
export default function Page() {
  return <BookingsList mode="buyer" hrefBase="/account/lodges" />;
}
