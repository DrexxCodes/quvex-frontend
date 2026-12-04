import { DashboardShell } from '@/components/layout/DashboardShell';
import { getSessionContext } from '@/features/auth/server';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getSessionContext();
  return (
    <DashboardShell title="Admin" navKey="admin" user={{ name: ctx?.user.fullName ?? 'Admin', email: ctx?.user.email ?? '' }}>
      {children}
    </DashboardShell>
  );
}
