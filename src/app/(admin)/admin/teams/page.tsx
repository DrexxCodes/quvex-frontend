import type { Metadata } from 'next';
import { TeamAdmin } from '@/features/iam';

export const metadata: Metadata = { title: 'Teams' };

export default function Page() {
  return <TeamAdmin />;
}
