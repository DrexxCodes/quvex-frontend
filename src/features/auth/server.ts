import 'server-only';
import { cache } from 'react';
import { hasSupabase } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';
import type { Business, BusinessKind, BusinessStatus, Profile, Role } from './types';

export interface SessionContext {
  userId: string;
  user: Pick<Profile, 'email' | 'fullName' | 'phone' | 'role'>;
  business: Pick<Business, 'storeName' | 'username' | 'status' | 'statusReason' | 'suspendedUntil' | 'logoUrl' | 'bannerUrl' | 'kind' | 'blockPublishing' | 'pickupAddress'> | null;
}

/**
 * Who is signed in, for Server Components. Reads through RLS (a person can only read their own rows).
 * Memoised per request. Returns null for guests or when Supabase is not configured.
 */
export const getSessionContext = cache(async (): Promise<SessionContext | null> => {
  if (!hasSupabase) return null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims?.sub;
    if (!userId) return null;

    const [{ data: profile, error: profileError }, { data: business, error: businessError }] = await Promise.all([
      supabase.from('profiles').select('email, full_name, phone, role').eq('id', userId).maybeSingle(),
      supabase.from('businesses').select('store_name, username, status, status_reason, suspended_until, logo_url, banner_url, kind, block_publishing, pickup_address').eq('owner_id', userId).maybeSingle(),
    ]);
    if (profileError || businessError) console.error('[session] could not read the signed-in user', { profile: profileError?.message, business: businessError?.message });
    if (!profile) return null;

    return {
      userId,
      user: { email: profile.email as string, fullName: profile.full_name as string | null, phone: profile.phone as string | null, role: profile.role as Role },
      business: business
        ? {
            storeName: business.store_name as string,
            username: business.username as string,
            status: business.status as BusinessStatus,
            statusReason: business.status_reason as string | null,
            suspendedUntil: business.suspended_until as string | null,
            logoUrl: business.logo_url as string | null,
            bannerUrl: business.banner_url as string | null,
            kind: business.kind as BusinessKind,
            blockPublishing: business.block_publishing as boolean,
            pickupAddress: business.pickup_address as string | null,
          }
        : null,
    };
  } catch (e) {
    console.error('[session] failed', e);
    return null;
  }
});
