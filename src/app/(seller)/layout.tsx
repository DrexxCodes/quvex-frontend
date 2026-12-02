import { DashboardShell } from '@/components/layout/DashboardShell';
import { BusinessBanner } from '@/features/auth';
import { getSessionContext } from '@/features/auth/server';

export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getSessionContext();
  return (
    <DashboardShell title="Seller" navKey="seller" banner={<BusinessBanner business={ctx?.business ?? null} />}>
      {children}
    </DashboardShell>
  );
}
