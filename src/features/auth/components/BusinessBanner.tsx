'use client';

import { Clock, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { formatDate } from '@/lib/format';
import type { SessionContext } from '../server';
import { useSupabase } from '../hooks/use-session';
import type { BusinessStatus } from '../types';

type Biz = NonNullable<SessionContext['business']>;

const COLUMNS = 'store_name, username, status, status_reason, suspended_until, logo_url, banner_url, kind, block_publishing, pickup_address';

/**
 * Persistent top banner for seller pages. It starts from what the server rendered, then listens for changes to the owner's business row
 * (Supabase realtime) so an admin's suspend, ban or restore shows within a moment, with no reload. The page is refreshed too, so the sidebar card
 * and any server-rendered rule (such as the disabled withdraw button) follow.
 */
export function BusinessBanner({ userId, business }: { userId: string | null; business: SessionContext['business'] }) {
  const supabase = useSupabase();
  const router = useRouter();
  const instance = useId();
  const [seen, setSeen] = useState<{ from: SessionContext['business']; live: SessionContext['business'] }>({ from: business, live: business });
  // a fresh server render (after router.refresh or navigation) replaces what we hold
  if (seen.from !== business) setSeen({ from: business, live: business });
  const live = seen.live;

  useEffect(() => {
    if (!supabase || !userId) return;
    let active = true;
    const reload = async () => {
      const { data } = await supabase.from('businesses').select(COLUMNS).eq('owner_id', userId).maybeSingle();
      if (!active || !data) return;
      const next: Biz = {
        storeName: data.store_name as string,
        username: data.username as string,
        status: data.status as BusinessStatus,
        statusReason: data.status_reason as string | null,
        suspendedUntil: data.suspended_until as string | null,
        logoUrl: data.logo_url as string | null,
        bannerUrl: data.banner_url as string | null,
        kind: data.kind as Biz['kind'],
        blockPublishing: data.block_publishing as boolean,
        pickupAddress: data.pickup_address as string | null,
      };
      setSeen((s) => ({ ...s, live: next }));
      router.refresh();
    };
    const channel = supabase
      .channel(`business:${userId}:${instance}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'businesses', filter: `owner_id=eq.${userId}` }, () => void reload())
      .subscribe();
    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [supabase, userId, router, instance]);

  if (!live) return null;

  if (live.status === 'suspended') {
    return (
      <div role="alert" className="flex items-start gap-3 bg-danger px-4 py-3 text-sm text-white sm:px-6">
        <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold">Your business is suspended.</strong> You still receive orders and can use your dashboard, but you cannot withdraw
          {live.blockPublishing ? ' or publish new listings' : ''}.
          {live.statusReason ? ` Reason: ${live.statusReason}.` : ''}
          {live.suspendedUntil ? ` This ends on ${formatDate(live.suspendedUntil)}.` : ''}
        </p>
      </div>
    );
  }

  if (live.status === 'banned') {
    return (
      <div role="alert" className="flex items-start gap-3 bg-danger px-4 py-3 text-sm text-white sm:px-6">
        <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold">Your business is banned.</strong> Your storefront is hidden and you cannot sell or withdraw.
          {live.statusReason ? ` Reason: ${live.statusReason}.` : ''} Contact support if you think this is a mistake.
        </p>
      </div>
    );
  }

  if (live.status === 'pending') {
    return (
      <div role="status" className="flex items-start gap-3 bg-warning-soft px-4 py-3 text-sm text-warning sm:px-6">
        <Clock className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold">Verify to start selling.</strong> Set up your store and save drafts now. You can publish once an admin approves your ID.{' '}
          <Link href="/dashboard/verification" className="font-semibold underline">Verify now</Link>
        </p>
      </div>
    );
  }
  return null;
}
