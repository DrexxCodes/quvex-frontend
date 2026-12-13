'use client';

import { Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { chatApi } from '../api';
import { PAYMENT_WARNING } from '../constants';

/** What an invite link opens: the room's name and how full it is, and a Join button. */
export function JoinRoom({ code }: { code: string }) {
  const { run, ready, signedIn } = useAuthedApi();
  const router = useRouter();
  const [info, setInfo] = useState<{ name: string; memberCount: number; full: boolean; max: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!ready || !signedIn) return;
    let alive = true;
    run((t) => chatApi.preview(t, code)).then((i) => alive && setInfo(i)).catch((e: unknown) => alive && setError(errorText(e)));
    return () => {
      alive = false;
    };
  }, [ready, signedIn, run, code]);

  const join = async () => {
    setBusy(true);
    setError(null);
    try {
      const out = await run((t) => chatApi.join(t, code));
      router.replace(`/chat/${out.conversationId}`);
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-md items-center px-4">
      <Card className="w-full space-y-4 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><Users className="size-7" aria-hidden="true" /></span>
        {info ? (
          <>
            <div><p className="text-sm text-muted-foreground">You are invited to</p><h1 className="text-xl font-bold">{info.name}</h1><p className="mt-1 text-sm text-muted-foreground">{info.memberCount} of {info.max} people{info.full ? ' (full)' : ''}</p></div>
            <p className="rounded-card bg-warning-soft px-3 py-2 text-xs text-warning">{PAYMENT_WARNING}</p>
            <Button className="w-full" onClick={() => void join()} loading={busy} disabled={info.full}>{info.full ? 'Room is full' : 'Join room'}</Button>
          </>
        ) : error ? (
          <><p role="alert" className="text-sm text-danger">{error}</p><Button variant="outline" onClick={() => router.push('/chat')}>Go to messages</Button></>
        ) : (
          <div className="space-y-2" aria-busy="true"><Skeleton className="mx-auto h-6 w-2/3" /><Skeleton className="mx-auto h-4 w-1/2" /></div>
        )}
        {info && error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      </Card>
    </div>
  );
}
