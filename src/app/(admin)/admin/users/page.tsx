import type { Metadata } from 'next';
import { UsersAdmin } from '@/features/users';

export const metadata: Metadata = { title: 'Users' };

export default function Page() {
  return <UsersAdmin />;
}
