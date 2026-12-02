'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useSupabase } from '../hooks/use-session';

export function SignOutButton({ variant = 'outline', iconOnly = false }: { variant?: 'outline' | 'ghost'; iconOnly?: boolean }) {
  const router = useRouter();
  const supabase = useSupabase();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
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
