'use client';

import type { Session } from '@supabase/supabase-js';
import { useEffect, useMemo, useState } from 'react';
import { hasSupabase } from '@/lib/env';
import { createClient } from '@/lib/supabase/client';

/** One browser client per component tree. Returns null when Supabase is not configured. */
export function useSupabase() {
  return useMemo(() => (hasSupabase ? createClient() : null), []);
}

export interface SessionState {
  session: Session | null;
  /** False until the first read finishes, so the UI can avoid flashing "Sign in" for signed-in people. */
  ready: boolean;
}

export function useSession(): SessionState {
  const supabase = useSupabase();
  const [state, setState] = useState<SessionState>({ session: null, ready: !supabase });

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setState({ session: data.session, ready: true });
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setState({ session, ready: true }));
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  return state;
}
