import { DashboardShell } from '@/components/layout/DashboardShell';

/** Seller dashboard chrome. Stage 10 adds the "Your business is suspended" banner via the `banner` prop. */
export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell title="Seller" navKey="seller">
      {children}
    </DashboardShell>
  );
}
