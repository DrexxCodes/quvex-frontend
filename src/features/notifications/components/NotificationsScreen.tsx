'use client';

import { Bell, BellOff, BellRing, CheckCheck, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { useInView } from '@/hooks/use-in-view';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import { notificationsApi } from '../api';
import { useNotifications } from '../hooks/use-notifications';
import { usePush } from '../hooks/use-push';
import { useUnread } from '../hooks/use-unread';
import type { Notification } from '../types';

/** The notification centre: everything the platform told this person, newest first. New ones appear live. */
export function NotificationsScreen() {
  const { run, signedIn, ready } = useAuthedApi();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const list = useNotifications(unreadOnly);
  const { refresh, markRead, setError } = list;
  const { unread, setUnread } = useUnread(useCallback(() => void refresh(), [refresh]));
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);
  const error = list.error;
  const hasRead = list.items.some((n) => n.read);

  async function markAll() {
    setError(null);
    try {
      await run((t) => notificationsApi.markRead(t, { all: true }));
      setUnread(0);
      markRead('all');
      if (unreadOnly) await refresh();
    } catch (e) {
      setError(errorText(e));
    }
  }
  async function open(n: Notification) {
    if (n.read) return;
    setUnread((u) => Math.max(0, u - 1));
    markRead([n.id]);
    run((t) => notificationsApi.markRead(t, { ids: [n.id] })).catch(() => undefined);
  }
  async function remove(n: Notification) {
    if (!n.read) setUnread((u) => Math.max(0, u - 1));
    await list.remove(n.id);
  }
  async function clearRead() {
    setClearing(true);
    await list.removeRead();
    setClearing(false);
    setConfirmClear(false);
  }

  if (ready && !signedIn) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <p className="font-medium">Sign in to see your notifications</p>
        <Link href="/login?next=/notifications" className="mt-3 inline-block font-semibold text-primary underline">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 lg:grid lg:max-w-6xl lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-start lg:gap-8 lg:space-y-0 xl:grid-cols-[21rem_minmax(0,1fr)] xl:gap-10">
      {/* On large screens this column stays in view while the list scrolls. */}
      <aside className="space-y-4 lg:sticky lg:top-24">
      <div className="flex items-end justify-between gap-3 lg:flex-col lg:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground">{unread ? `${unread} unread` : 'You are all caught up'}</p>
        </div>
        <div className="flex flex-wrap justify-end gap-2 lg:justify-start">
          <Button variant="outline" size="sm" disabled={!unread} onClick={() => void markAll()}><CheckCheck className="size-4" aria-hidden="true" />Mark all read</Button>
          {confirmClear ? (
            <>
              <Button variant="danger" size="sm" loading={clearing} onClick={() => void clearRead()}>Delete all read</Button>
              <Button variant="ghost" size="sm" disabled={clearing} onClick={() => setConfirmClear(false)}>Cancel</Button>
            </>
          ) : (
            <Button variant="outline" size="sm" disabled={!hasRead} onClick={() => setConfirmClear(true)}><Trash2 className="size-4" aria-hidden="true" />Delete read</Button>
          )}
        </div>
      </div>

      <PushCard />

      <div className="flex gap-2" role="group" aria-label="Filter">
        <Chip selected={!unreadOnly} onClick={() => setUnreadOnly(false)}>All</Chip>
        <Chip selected={unreadOnly} onClick={() => setUnreadOnly(true)}>Unread</Chip>
      </div>
      </aside>

      <section aria-label="Notification list" className="min-w-0 space-y-4">
      {error && list.items.length ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}

      {list.error && !list.items.length ? (
        <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{list.error}</p><Button variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
      ) : list.loading && !list.items.length ? (
        <div className="space-y-3" aria-busy="true"><Skeleton className="h-20 rounded-card" /><Skeleton className="h-20 rounded-card" /><Skeleton className="h-20 rounded-card" /></div>
      ) : !list.items.length ? (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><Bell className="size-6" aria-hidden="true" /></span>
          <p className="font-medium">{unreadOnly ? 'Nothing unread' : 'No notifications yet'}</p>
          <p className="max-w-xs text-sm text-muted-foreground">Order updates, payouts and account notices show up here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {list.items.map((n) => (
            <li key={n.id} className={cn('flex items-start gap-1 rounded-card border bg-card pr-1 shadow-card', n.read ? 'border-border/60' : 'border-primary/40')}><Row n={n} onOpen={() => void open(n)} /><button type="button" onClick={() => void remove(n)} aria-label={`Delete notification: ${n.title}`} className="tap mt-2 grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-danger-soft hover:text-danger"><Trash2 className="size-4" aria-hidden="true" /></button></li>
          ))}
        </ul>
      )}
      <div ref={sentinel} aria-hidden="true" />
      </section>
    </div>
  );
}

function Row({ n, onOpen }: { n: Notification; onOpen: () => void }) {
  const inner = (
    <>
      <span aria-hidden="true" className={cn('mt-2 size-2.5 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-primary')} />
      <span className="min-w-0 flex-1">
        <span className={cn('block text-sm', n.read ? 'font-medium' : 'font-semibold')}>{n.title}{n.read ? null : <span className="sr-only"> (unread)</span>}</span>
        <span className="mt-0.5 block whitespace-pre-line text-sm text-muted-foreground">{n.body}</span>
        <span className="mt-1 block text-xs text-muted-foreground">{formatDate(n.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
      </span>
    </>
  );
  const cls = 'flex min-w-0 flex-1 items-start gap-3 rounded-card px-3 py-3.5 text-left hover:bg-muted/60';
  if (n.link?.startsWith('https://')) return <a href={n.link} target="_blank" rel="noopener noreferrer" onClick={onOpen} className={cls}>{inner}</a>;
  return n.link ? <Link href={n.link} onClick={onOpen} className={cls}>{inner}</Link> : <button type="button" onClick={onOpen} className={cls}>{inner}</button>;
}

function PushCard() {
  const { state, busy, error, turnOn, turnOff } = usePush();
  if (state === 'unsupported') return null;
  const Icon = state === 'on' ? BellRing : BellOff;
  return (
    <Card className="flex items-center gap-3 p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><Icon className="size-5" aria-hidden="true" /></span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{state === 'on' ? 'Alerts are on for this device' : 'Get alerts on this device'}</p>
        <p className="text-xs text-muted-foreground">{state === 'denied' ? 'Alerts are blocked in your browser settings. Allow them for this site, then come back.' : error ?? 'Orders, payouts and account notices, even when Quvex is closed.'}</p>
      </div>
      {state === 'denied' ? null : state === 'on' ? <Button variant="outline" size="sm" loading={busy} onClick={() => void turnOff()}>Turn off</Button> : <Button size="sm" loading={busy} onClick={() => void turnOn()}>Turn on</Button>}
    </Card>
  );
}
