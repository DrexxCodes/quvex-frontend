'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useSupabase } from '../hooks/use-session';

/** Stops push on this device for this account (a shared phone must not keep receiving someone else's alerts). Never blocks sign-out. */
async function forgetDevice(supabase: ReturnType<typeof useSupabase>) {
  try {
    // the saved copy of this person's notification list must not outlive their session on a shared device
    const { clearCachedNotifications } = await import('@/features/notifications');
    clearCachedNotifications();
    const { clearChatCache } = await import('@/features/chat');
    clearChatCache();
    if (!supabase || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const { notificationsApi, disablePush } = await import('@/features/notifications');
    const { data } = await supabase.auth.getSession();
    const token = await disablePush();
    if (token && data.session) await notificationsApi.removeDevice(data.session.access_token, token);
  } catch {
    /* sign out anyway */
  }
}

export function SignOutButton({ variant = 'outline', iconOnly = false }: { variant?: 'outline' | 'ghost'; iconOnly?: boolean }) {
  const router = useRouter();
  const supabase = useSupabase();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    await forgetDevice(supabase);
    await supabase?.auth.signOut();
    router.replace('/');
    router.refresh();
  }

  return (
    <Button variant={variant} size={iconOnly ? 'icon' : 'md'} onClick={signOut} loading={busy} aria-label={iconOnly ? 'Sign out' : undefined}>
      {iconOnly ? null : <LogOut className="size-4" aria-hidden="true" />}
      {iconOnly ? <LogOut className="size-5" aria-hidden="true" /> : 'Sign out'}
    </Button>
  );
}
