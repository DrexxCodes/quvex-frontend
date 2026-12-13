'use client';

import { Bell } from 'lucide-react';
import { useCallback } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthedApi } from '@/features/orders/hooks/use-api';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { useInView } from '@/hooks/use-in-view';
import { formatDate, plural } from '@/lib/format';
import { notificationsApi } from '../api';
import { GROUP_LABEL } from '../lib/pages';
import type { Broadcast } from '../types';

const who = (b: Broadcast) => (b.audience === 'user' ? (b.targetEmail ?? 'One person') : GROUP_LABEL[b.audience]);

/** What admins sent before: the 20 newest, more as you scroll. */
export function AdminHistory({ reloadKey }: { reloadKey: number }) {
  const { run, signedIn } = useAuthedApi();
  const load = useCallback((cursor: string | null) => run((t) => notificationsApi.sent(t, cursor)), [run]);
  const list = usePaged<Broadcast>(load, `sent-${reloadKey}`, signedIn);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);

  return (
    <Card className="p-2 sm:p-3">
      <h2 className="px-2 pb-1 pt-2 text-sm font-semibold">Sent</h2>
      {list.error ? (
        <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
      ) : list.loading && !list.items.length ? (
        <div className="space-y-3 p-2" aria-busy="true"><Skeleton className="h-16 rounded-card" /><Skeleton className="h-16 rounded-card" /></div>
      ) : !list.items.length ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><Bell className="size-6" aria-hidden="true" /></span>
          <p className="font-medium">Nothing sent yet</p>
        </div>
      ) : (
        <ul className="divide-y divide-border/60">
          {list.items.map((b) => (
            <li key={b.id} className="space-y-1 px-2 py-3">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 truncate text-sm font-semibold">{b.title}</p>
                <Badge tone={b.pushError ? 'danger' : 'success'}>{b.pushError ? 'Push problem' : `${b.pushSent}/${b.pushDevices} devices`}</Badge>
              </div>
              <p className="line-clamp-2 whitespace-pre-line text-sm text-muted-foreground">{b.body}</p>
              <p className="text-xs text-muted-foreground">
                To {who(b)} · {plural(b.recipients, 'person', 'people')}{b.inApp ? '' : ' · push only'}{b.link ? ` · ${b.link}` : ''} · {formatDate(b.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}{b.sentByEmail ? ` · ${b.sentByEmail}` : ''}
              </p>
              {b.pushError ? <p className="text-xs text-danger">{b.pushError}</p> : null}
            </li>
          ))}
        </ul>
      )}
      {list.more ? <Skeleton className="mx-2 mt-2 h-12 rounded-card" /> : null}
      <div ref={sentinel} aria-hidden="true" />
    </Card>
  );
}
