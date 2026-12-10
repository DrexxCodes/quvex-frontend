import { DashboardShell } from '@/components/layout/DashboardShell';
import { BusinessBanner } from '@/features/auth';
import { getSessionContext } from '@/features/auth/server';

export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getSessionContext();
  const business = ctx?.business ?? null;
  return (
    <DashboardShell
      title="Seller"
      navKey="seller"
      user={{ name: ctx?.user.fullName ?? business?.storeName ?? 'Seller', email: ctx?.user.email ?? '' }}
      store={business ? { name: business.storeName, username: business.username, logoUrl: business.logoUrl, status: business.status } : null}
      banner={<BusinessBanner userId={ctx?.userId ?? null} business={business} />}
    >
      {children}
    </DashboardShell>
  );
}
