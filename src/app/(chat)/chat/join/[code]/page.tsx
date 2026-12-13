import type { Metadata } from 'next';
import { JoinRoom } from '@/features/chat';

export const metadata: Metadata = { title: 'Join a room' };

export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <JoinRoom code={code} />;
}
