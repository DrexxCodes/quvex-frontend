import type { Metadata } from 'next';
import { MyReferrals } from '@/features/referrals';

export const metadata: Metadata = { title: 'Referrals' };

export default function Page() {
  return <MyReferrals />;
}
