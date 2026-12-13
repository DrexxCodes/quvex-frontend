'use client';

import { MessageCircle } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { ButtonProps } from '@/components/ui/Button';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { chatApi } from '../api';
import type { TargetType } from '../types';

interface Props extends Pick<ButtonProps, 'variant' | 'size' | 'className'> {
  target: { type: TargetType; id: string };
  label?: string;
}

/** "Chat" on a product, store, lodge or roommate post. Opens (or finds) the chat with whoever owns it. Guests are sent to sign in and come back. */
export function StartChatButton({ target, label = 'Chat', variant = 'soft', size = 'md', className }: Props) {
  const { run, signedIn, ready } = useAuthedApi();
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = async () => {
    if (!signedIn) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const out = await run((t) => chatApi.start(t, target));
      router.push(`/chat/${out.conversation.id}`);
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button variant={variant} size={size} className={className} onClick={() => void go()} loading={busy} disabled={!ready}>
        <MessageCircle className="size-4" aria-hidden="true" />{label}
      </Button>
      {error ? <span role="alert" className="text-xs text-danger">{error}</span> : null}
    </span>
  );
}
