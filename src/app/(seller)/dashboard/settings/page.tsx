import { redirect } from 'next/navigation';
import { getSessionContext } from '@/features/auth/server';
import { StoreAppearance, StorePickup } from '@/features/seller';

export const metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const ctx = await getSessionContext();
  if (!ctx?.business) redirect('/dashboard/onboarding');
  const { business } = ctx;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <StoreAppearance username={business.username} logoUrl={business.logoUrl} bannerUrl={business.bannerUrl} />
      <StorePickup pickupAddress={business.pickupAddress} />
    </div>
  );
}
