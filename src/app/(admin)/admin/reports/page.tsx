import type { Metadata } from 'next';
import { ReportsAdmin } from '@/features/moderation';

export const metadata: Metadata = { title: 'Reports' };

export default function Page() {
  return <ReportsAdmin />;
}
