'use client';

import { CalendarPlus, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { formatDate, formatNaira } from '@/lib/format';
import { roommatesApi } from '../api';
import { STATUS_LABEL, STATUS_TONE } from '../constants';
import type { MyPost, RoommateAction } from '../types';

/** My roommate posts: renew for free, mark as filled, edit, remove. */
export function MyRoommates() {
  const router = useRouter();
  const { run, ready, signedIn } = useAuthedApi();
  const [items, setItems] = useState<MyPost[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(() => run((t) => roommatesApi.mine(t)).then((l) => { setItems(l); setError(null); }).catch((e) => setError(errorText(e))), [run]);
  useEffect(() => { if (ready && signedIn) void load(); }, [ready, signedIn, load]);

  async function act(p: MyPost, action: RoommateAction) {
    setBusy(`${p.id}:${action}`); setError(null);
    try { const u = await run((t) => roommatesApi.act(t, p.id, action)); setItems((cur) => (action === 'remove' ? (cur ?? []).filter((x) => x.id !== p.id) : (cur ?? []).map((x) => (x.id === u.id ? u : x)))); } catch (e) { setError(errorText(e)); } finally { setBusy(null); }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-start justify-between gap-3"><div><h1 className="text-2xl font-bold tracking-tight">My roommate posts</h1><p className="text-sm text-muted-foreground">Renew a post for free, or mark it filled when you have found someone.</p></div><Button onClick={() => router.push('/lodges/roommates/new')}>New post</Button></div>
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
      {!items ? <Skeleton className="h-40 rounded-card" /> : !items.length ? (
        <Card className="flex flex-col items-center gap-2 py-12 text-center"><span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><Users className="size-6" aria-hidden="true" /></span><p className="font-medium">No posts yet</p><p className="max-w-xs text-sm text-muted-foreground">Already paid for an apartment? Post a bedspace for a roommate.</p></Card>
      ) : (
        <ul className="space-y-3">
          {items.map((p) => (
            <li key={p.id}>
              <Card className="space-y-3">
                <div className="flex gap-4">
                  <span className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-muted">{p.coverUrl ? <Image src={p.coverUrl} alt="" fill sizes="80px" className="object-cover" /> : null}</span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2"><Badge tone={STATUS_TONE[p.status]}>{STATUS_LABEL[p.status]}</Badge><span className="text-xs text-muted-foreground">#{p.ref}</span></div>
                    <p className="truncate font-medium">{p.apartmentArea}</p>
                    <p className="truncate text-sm text-muted-foreground">{p.zone}, {p.campus} · {formatNaira(p.rentSplitKobo)}</p>
                    <p className="text-xs text-muted-foreground">{p.status === 'active' && p.expiresAt ? `Live until ${formatDate(p.expiresAt)}` : p.status === 'expired' ? 'Renew to put it back in the feed' : `Move in ${formatDate(p.moveInDate)}`}</p>
                  </div>
                </div>
                {p.status === 'rejected' && p.rejectionReason ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">Rejected: {p.rejectionReason}. Edit and save to send it back for review.</p> : null}
                <div className="flex flex-wrap gap-2">
                  {p.status === 'active' ? <Link href={`/lodges/roommates/${p.ref}`} className="tap inline-flex items-center rounded-full bg-muted px-4 text-sm font-medium">View</Link> : null}
                  {['active', 'pending_review', 'rejected'].includes(p.status) ? <Link href={`/account/roommates/${p.id}`} className="tap inline-flex items-center rounded-full bg-muted px-4 text-sm font-medium">Edit</Link> : null}
                  {['active', 'expired'].includes(p.status) ? <Button size="sm" variant={p.status === 'expired' ? 'primary' : 'outline'} loading={busy === `${p.id}:renew`} onClick={() => void act(p, 'renew')}><CalendarPlus className="size-4" aria-hidden="true" />Renew (free)</Button> : null}
                  {['active', 'pending_review'].includes(p.status) ? <Button size="sm" variant="outline" loading={busy === `${p.id}:fill`} onClick={() => void act(p, 'fill')}>Mark as filled</Button> : null}
                  <Button size="sm" variant="ghost" loading={busy === `${p.id}:remove`} onClick={() => void act(p, 'remove')}>Remove</Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
