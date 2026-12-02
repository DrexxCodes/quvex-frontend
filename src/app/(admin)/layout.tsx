import { DashboardShell } from '@/components/layout/DashboardShell';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell title="Admin" navKey="admin">
      {children}
    </DashboardShell>
  );
}
