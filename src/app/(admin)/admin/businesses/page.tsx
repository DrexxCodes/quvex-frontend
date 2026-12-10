import type { Metadata } from 'next';
import { BusinessesAdmin } from '@/features/moderation';

export const metadata: Metadata = { title: 'Businesses' };

const STATUSES = ['pending', 'active', 'suspended', 'banned'] as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  return <BusinessesAdmin initialStatus={STATUSES.find((s) => s === status) ?? ''} />;
}
