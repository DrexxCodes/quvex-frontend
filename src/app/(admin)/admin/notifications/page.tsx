import type { Metadata } from 'next';
import { NotificationsAdmin } from '@/features/notifications';

export const metadata: Metadata = { title: 'Notifications' };

export default function Page() {
  return <NotificationsAdmin />;
}
