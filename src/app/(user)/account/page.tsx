import { ArrowRight, BadgeCheck, BedDouble, PackageOpen, Store, Users } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Avatar } from '@/components/avatars';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { SignOutButton } from '@/features/auth';
import { ProfileForm } from '@/features/auth/components/ProfileForm';
import { getSessionContext } from '@/features/auth/server';

export const metadata = { title: 'Account' };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ seller?: string }> }) {
  const [ctx, { seller }] = await Promise.all([getSessionContext(), searchParams]);
  if (!ctx) redirect('/login?next=/account');
  const { user, business } = ctx;

  return (
    <div className="mx-auto max-w-xl space-y-6">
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

      <Card>
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Your details</h2>
        <ProfileForm fullName={user.fullName} phone={user.phone} />
      </Card>

      <Link href="/orders" className="tap flex items-center justify-between rounded-card border border-border bg-card p-5 font-medium">
        <span className="flex items-center gap-3"><PackageOpen className="size-5 text-muted-foreground" aria-hidden="true" />My orders</span>
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>

      <Link href="/account/lodges" className="tap flex items-center justify-between rounded-card border border-border bg-card p-5 font-medium">
        <span className="flex items-center gap-3"><BedDouble className="size-5 text-muted-foreground" aria-hidden="true" />My lodge bookings</span>
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>

      <Link href="/account/verify" className="tap flex items-center justify-between rounded-card border border-border bg-card p-5 font-medium">
        <span className="flex items-center gap-3"><BadgeCheck className="size-5 text-muted-foreground" aria-hidden="true" />Get verified</span>
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
      <Link href="/account/roommates" className="tap flex items-center justify-between rounded-card border border-border bg-card p-5 font-medium">
        <span className="flex items-center gap-3"><Users className="size-5 text-muted-foreground" aria-hidden="true" />My roommate posts</span>
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>

      {user.role === 'admin' ? (
        <Link href="/admin" className="tap flex items-center justify-between rounded-card border border-border bg-card p-5 font-medium">
          Admin dashboard <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      ) : business && business.status !== 'banned' ? (
        <Link href="/dashboard" className="tap flex items-center justify-between rounded-card border border-border bg-card p-5">
          <span className="flex items-center gap-3">
            <Avatar seed={business.username} kind="seller" src={business.logoUrl} size={40} />
            <span>
              <span className="block font-medium">{business.storeName}</span>
              <span className="block text-sm text-muted-foreground">@{business.username} · {business.status}</span>
            </span>
          </span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      ) : !business ? (
        <Link href="/dashboard/onboarding" className="tap flex items-center justify-between rounded-card border border-dashed border-border p-5">
          <span className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground">
              <Store className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-medium">Open a store</span>
              <span className="block text-sm text-muted-foreground">Sell on Quvex in a few minutes</span>
            </span>
          </span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      ) : null}

      <SignOutButton />
    </div>
  );
}
