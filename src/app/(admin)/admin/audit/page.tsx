import type { Metadata } from 'next';
import { AuditLog } from '@/features/moderation';

export const metadata: Metadata = { title: 'Audit log' };

export default function Page() {
  return <AuditLog />;
}
