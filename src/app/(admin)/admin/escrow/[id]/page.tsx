import { BookingScreen } from '@/features/lodge';

export const metadata = { title: 'Escrow booking' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingScreen id={id} backHref="/admin/escrow" backLabel="Escrow centre" />;
}
