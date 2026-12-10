import { BookingsList } from '@/features/lodge';

export const metadata = { title: 'Escrow centre' };
export default function Page() {
  return <BookingsList mode="admin" hrefBase="/admin/escrow" />;
}
