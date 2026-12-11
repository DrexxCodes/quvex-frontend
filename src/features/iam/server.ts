import 'server-only';
import { cache } from 'react';
import { hasSupabase } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';
import { iamApi } from './api';
import type { Iam } from './types';

export type IamResult = { iam: Iam; error: null } | { iam: null; error: 'signed-out' | 'unavailable' };

/**
 * Asks the backend's IAM endpoint what this admin may do. The admin layout builds the menu from the answer.
 * Memoised per request. The backend re-checks every call, so this is layout only, never the lock.
 */
export const getIam = cache(async (): Promise<IamResult> => {
  if (!hasSupabase) return { iam: null, error: 'signed-out' };
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return { iam: null, error: 'signed-out' };
    return { iam: await iamApi.me(token), error: null };
  } catch (e) {
    console.error('[iam] could not load permissions', e);
    return { iam: null, error: 'unavailable' };
  }
});
