import { BadgeCheck, BedDouble, Gift, PackageOpen, ShieldCheck, Store, Users } from 'lucide-react';
import { redirect } from 'next/navigation';
import { Avatar } from '@/components/avatars';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { SignOutButton } from '@/features/auth';
import { AccountLink } from '@/features/auth/components/AccountLink';
import { ProfileForm } from '@/features/auth/components/ProfileForm';
import { getSessionContext } from '@/features/auth/server';
import { DevicesCard } from '@/features/devices';

export const metadata = { title: 'Account' };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ seller?: string }> }) {
  const [ctx, { seller }] = await Promise.all([getSessionContext(), searchParams]);
  if (!ctx) redirect('/login?next=/account');
  const { user, business } = ctx;

  return (
    <div className="w-full space-y-6">
      {seller === 'banned' ? (
        <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger">
          Your business has been banned and the seller area is closed. Contact support if you think this is a mistake.
        </p>
      ) : null}

      <div className="flex items-center gap-4">
        <Avatar seed={user.email} size={64} />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{user.fullName ?? 'Your account'}</h1>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          <Badge tone={user.role === 'admin' ? 'purple' : user.role === 'seller' ? 'info' : 'neutral'} className="mt-1 capitalize">
            {user.role === 'user' ? 'Buyer' : user.role}
          </Badge>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card>
          <h2 className="mb-4 text-lg font-semibold tracking-tight">Your details</h2>
          <ProfileForm fullName={user.fullName} phone={user.phone} />
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <AccountLink href="/orders" label="My orders" icon={<PackageOpen className="size-5" aria-hidden="true" />} />
          <AccountLink href="/account/lodges" label="My lodge bookings" icon={<BedDouble className="size-5" aria-hidden="true" />} />
          <AccountLink href="/account/verify" label="Get verified" icon={<BadgeCheck className="size-5" aria-hidden="true" />} />
          <AccountLink href="/account/roommates" label="My roommate posts" icon={<Users className="size-5" aria-hidden="true" />} />
          <AccountLink href="/account/referrals" label="Referrals" hint="Invite friends with your link" icon={<Gift className="size-5" aria-hidden="true" />} />

          {user.role === 'admin' ? (
            <AccountLink href="/admin" label="Admin dashboard" icon={<ShieldCheck className="size-5" aria-hidden="true" />} />
          ) : business && business.status !== 'banned' ? (
            <AccountLink
              href="/dashboard"
              label={business.storeName}
              hint={`@${business.username} · ${business.status}`}
              icon={<Avatar seed={business.username} kind="seller" src={business.logoUrl} size={40} />}
            />
          ) : !business ? (
            <AccountLink href="/dashboard/onboarding" dashed label="Open a store" hint="Sell on Quvex in a few minutes" icon={<Store className="size-5" aria-hidden="true" />} />
          ) : null}

          <div className="sm:col-span-2">
            <SignOutButton />
          </div>
        </div>
      </div>

      <DevicesCard />
    </div>
  );
}
