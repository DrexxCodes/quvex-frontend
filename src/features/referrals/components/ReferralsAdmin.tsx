'use client';

import { Gift } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { useInView } from '@/hooks/use-in-view';
import { formatDate, plural } from '@/lib/format';
import { referralsApi } from '../api';
import type { AdminCode, AdminCodeDetail, AdminSignup } from '../types';
import { Last7Chart } from './Last7Chart';

/** Referrals: the 20 newest codes (more as you scroll). Tap one for its numbers, last 7 days and the people who signed up with it. */
export function ReferralsAdmin() {
  const { run, signedIn } = useAuthedApi();
  const [openId, setOpenId] = useState<string | null>(null);
  const load = useCallback((cursor: string | null) => run((t) => referralsApi.adminCodes(t, cursor)), [run]);
  const list = usePaged<AdminCode>(load, 'codes', signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);
  const open = list.items.find((c) => c.id === openId) ?? null;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Referrals</h1>
        <p className="text-sm text-muted-foreground">Newest referral codes first. A referral counts once the new person confirms their email.</p>
      </div>
      <Card className="p-2 sm:p-3">
        {list.error ? (
          <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
        ) : list.loading && !list.items.length ? (
          <div className="space-y-3 p-2" aria-busy="true"><Skeleton className="h-16 rounded-card" /><Skeleton className="h-16 rounded-card" /></div>
        ) : !list.items.length ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><Gift className="size-6" aria-hidden="true" /></span>
            <p className="font-medium">No referral codes yet</p>
          </div>
        ) : (
          <ul className="divide-y divide-border/60">
            {list.items.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setOpenId(c.id)} className="flex w-full items-center gap-3 rounded-card px-2 py-3 text-left hover:bg-muted/60">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono font-semibold">{c.code}</span>
                    <span className="block truncate text-sm text-muted-foreground">{c.owner.fullName ?? c.owner.email} · created {formatDate(c.createdAt)}</span>
                  </span>
                  <Badge tone={c.uses ? 'success' : 'neutral'}>{plural(c.uses, 'referral')}</Badge>
                </button>
              </li>
            ))}
          </ul>
        )}
        {list.more ? <Skeleton className="mx-2 mt-2 h-12 rounded-card" /> : null}
        <div ref={sentinel} aria-hidden="true" />
      </Card>
      <CodeSheet code={open} onClose={() => setOpenId(null)} />
    </div>
  );
}

function CodeSheet({ code, onClose }: { code: AdminCode | null; onClose: () => void }) {
  const { run } = useAuthedApi();
  const [detail, setDetail] = useState<AdminCodeDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const id = code?.id ?? null;

  useEffect(() => {
    if (!id) return;
    let live = true;
    run((t) => referralsApi.adminCode(t, id)).then((d) => live && (setDetail(d), setError(null))).catch((e) => live && setError(errorText(e)));
    return () => { live = false; setDetail(null); };
  }, [run, id]);

  return (
    <Sheet open={Boolean(code)} onOpenChange={(o) => !o && onClose()} size="lg" title={code?.code ?? 'Referral code'} description={code ? `${code.owner.fullName ?? ''} ${code.owner.email}`.trim() : undefined}>
      {code ? (
        <div className="space-y-5">
          {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-card bg-muted/60 p-4"><p className="text-xs text-muted-foreground">Through this link</p><p className="text-3xl font-bold tabular-nums">{detail?.uses ?? code.uses}</p></div>
            <div className="rounded-card bg-muted/60 p-4"><p className="text-xs text-muted-foreground">Owner all-time</p><p className="text-3xl font-bold tabular-nums">{detail ? detail.allTime : '…'}</p></div>
          </div>
          {detail ? <Last7Chart days={detail.last7} /> : <Skeleton className="h-36 rounded-card" />}
          <div>
            <h3 className="mb-2 text-sm font-semibold">People who signed up with it</h3>
            <SignupsList key={code.id} codeId={code.id} />
          </div>
        </div>
      ) : null}
    </Sheet>
  );
}

/** Newest first, 20 at a time, the next 20 as the list is scrolled. */
function SignupsList({ codeId }: { codeId: string }) {
  const { run, signedIn } = useAuthedApi();
  const load = useCallback((cursor: string | null) => run((t) => referralsApi.adminSignups(t, codeId, cursor)), [run, codeId]);
  const list = usePaged<AdminSignup>(load, codeId, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);

  if (list.error) return <p role="alert" className="text-sm text-danger">{list.error}</p>;
  if (list.loading && !list.items.length) return <Skeleton className="h-24 rounded-card" />;
  if (!list.items.length) return <p className="text-sm text-muted-foreground">Nobody has signed up with this code yet.</p>;
  return (
    <>
      <ul className="divide-y divide-border/60">
        {list.items.map((s) => (
          <li key={s.id} className="flex items-center gap-3 py-2.5">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{s.fullName ?? s.email}</span>
              <span className="block truncate text-xs text-muted-foreground">{s.fullName ? `${s.email} · ` : ''}{formatDate(s.joinedAt)}</span>
            </span>
            <Badge tone={s.status === 'counted' ? 'success' : 'warning'}>{s.status === 'counted' ? 'Counted' : 'Email not confirmed'}</Badge>
          </li>
        ))}
      </ul>
      {list.more ? <Skeleton className="mt-2 h-10 rounded-card" /> : null}
      <div ref={sentinel} aria-hidden="true" />
    </>
  );
}
