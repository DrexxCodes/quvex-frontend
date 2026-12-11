'use client';

import { Check, Copy, Gift, Share2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { env } from '@/lib/env';
import { referralsApi } from '../api';
import { referralLink } from '../lib/ref';
import type { MyReferrals as Mine } from '../types';
import { Last7Chart } from './Last7Chart';

/** /account/referrals: generate my code once, copy or share the link, and see how many people joined. */
export function MyReferrals() {
  const { run, signedIn } = useAuthedApi();
  const [data, setData] = useState<Mine | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    run((t) => referralsApi.mine(t)).then((r) => live && setData(r)).catch((e) => live && setError(errorText(e)));
    return () => { live = false; };
  }, [run, signedIn]);

  async function generate() {
    setBusy(true); setError(null);
    try {
      const { code } = await run((t) => referralsApi.generate(t));
      setData((d) => ({ total: d?.total ?? 0, last7: d?.last7 ?? [], code }));
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }

  const link = data?.code ? referralLink(env.appUrl, data.code) : null;

  async function copy() {
    if (!link) return;
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setError('Could not copy. Select the link and copy it by hand.'); }
  }
  async function share() {
    if (!link) return;
    try { await navigator.share({ title: 'Join me on Quvex', text: 'Sign up on Quvex with my link:', url: link }); } catch { /* closed the share sheet */ }
  }
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <div>
        <Link href="/account" className="text-sm text-muted-foreground hover:text-foreground">← Account</Link>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Referrals</h1>
        <p className="text-sm text-muted-foreground">Share your link. When someone signs up with it and confirms their email, they count here.</p>
      </div>

      {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}

      {!data && !error ? (
        <Skeleton className="h-40 rounded-card" />
      ) : data && !data.code ? (
        <Card className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><Gift className="size-6" aria-hidden="true" /></span>
          <p className="font-medium">You do not have a referral link yet</p>
          <Button loading={busy} onClick={() => void generate()}>Generate my referral link</Button>
        </Card>
      ) : data ? (
        <>
          <Card className="space-y-3">
            <p className="text-sm font-medium">Your referral link</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input readOnly value={link ?? ''} aria-label="Your referral link" onFocus={(e) => e.currentTarget.select()} className="h-11 min-w-0 flex-1 rounded-2xl border border-border bg-muted/50 px-4 text-sm" />
              <div className="flex gap-2">
                <Button variant="soft" className="flex-1 sm:flex-none" onClick={() => void copy()}>{copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}{copied ? 'Copied' : 'Copy'}</Button>
                {canShare ? <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => void share()}><Share2 className="size-4" aria-hidden="true" />Share</Button> : null}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Your code is <span className="font-mono font-semibold text-foreground">{data.code}</span>. People can also type it on the signup page.</p>
          </Card>

          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <Card className="flex flex-col justify-center">
              <p className="text-sm text-muted-foreground">All-time referrals</p>
              <p className="text-4xl font-bold tabular-nums tracking-tight">{data.total}</p>
            </Card>
            <Card><Last7Chart days={data.last7} /></Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
