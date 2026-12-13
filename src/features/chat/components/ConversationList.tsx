'use client';

import { BellOff, MessageCircle, Search, Users } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { cn } from '@/lib/cn';
import { chatTitle, listTime } from '../lib/messages';
import type { Conversation } from '../types';
import { ChatAvatar } from './ChatAvatar';

const TABS = [{ id: 'all', label: 'All' }, { id: 'unread', label: 'Unread' }, { id: 'groups', label: 'Groups' }] as const;
type Tab = (typeof TABS)[number]['id'];

interface Props {
  conversations: Conversation[];
  activeId: string | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onNewRoom: () => void;
}

/** The left pane: search, All / Unread / Groups, and one row per chat, newest first. */
export function ConversationList({ conversations, activeId, loading, error, onRetry, onNewRoom }: Props) {
  const [tab, setTab] = useState<Tab>('all');
  const [q, setQ] = useState('');
  const unreadCount = conversations.filter((c) => c.unread > 0).length;

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return conversations.filter((c) => {
      if (tab === 'unread' && c.unread === 0) return false;
      if (tab === 'groups' && c.kind !== 'group') return false;
      if (!needle) return true;
      return chatTitle(c).toLowerCase().includes(needle) || (c.lastMessage?.preview ?? '').toLowerCase().includes(needle) || (c.peer?.username ?? '').toLowerCase().includes(needle);
    });
  }, [conversations, tab, q]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-3 p-4 pb-2">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold tracking-tight">Messages</h1>
          <Button variant="soft" size="sm" onClick={onNewRoom} aria-label="New group room"><Users className="size-4" aria-hidden="true" />New room</Button>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" aria-label="Search chats" className="h-11 pl-10" />
        </div>
        <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Show">
          {TABS.map((t) => (
            <Chip key={t.id} selected={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label}{t.id === 'unread' && unreadCount ? ` (${unreadCount})` : ''}
            </Chip>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
        {loading && !conversations.length ? (
          <div className="space-y-2 p-2" aria-busy="true">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-[4.5rem] rounded-card" />)}</div>
        ) : error && !conversations.length ? (
          <div role="alert" className="space-y-3 px-4 py-10 text-center"><p className="text-sm text-danger">{error}</p><Button variant="outline" onClick={onRetry}>Try again</Button></div>
        ) : !shown.length ? (
          <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><MessageCircle className="size-6" aria-hidden="true" /></span>
            <p className="font-medium">{conversations.length ? 'No chats match' : 'No chats yet'}</p>
            {!conversations.length ? <p className="text-sm text-muted-foreground">Open a product, store, lodge or roommate post and tap Chat to start talking.</p> : null}
          </div>
        ) : (
          <ul className="space-y-0.5">
            {shown.map((c) => {
              const active = c.id === activeId;
              return (
                <li key={c.id}>
                  <Link
                    href={`/chat/${c.id}`}
                    aria-current={active ? 'page' : undefined}
                    className={cn('flex items-center gap-3 rounded-card px-3 py-3 transition-colors', active ? 'bg-primary-soft' : 'hover:bg-muted')}
                  >
                    <ChatAvatar conversation={c} size={48} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className={cn('truncate text-sm', c.unread ? 'font-bold' : 'font-semibold')}>{chatTitle(c)}</span>
                        {c.kind === 'direct' ? <VerifiedBadge kind={c.peer?.badge} compact className="hidden sm:inline-flex" /> : null}
                        {c.muted ? <BellOff className="size-3.5 shrink-0 text-muted-foreground" aria-label="Muted" /> : null}
                        <span className="ml-auto shrink-0 text-xs text-muted-foreground">{listTime(c.lastMessage?.at ?? c.activityAt)}</span>
                      </span>
                      <span className="mt-0.5 flex items-center gap-2">
                        <span className={cn('truncate text-sm', c.unread ? 'font-medium text-foreground' : 'text-muted-foreground')}>
                          {c.status === 'closed' ? 'This room is closed' : c.lastMessage ? `${c.lastMessage.mine ? 'You: ' : ''}${c.lastMessage.preview}` : c.context ? `About: ${c.context.title}` : 'Say hello'}
                        </span>
                        {c.unread ? <span className="ml-auto grid min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-bold leading-5 text-primary-foreground" aria-label={`${c.unread} unread`}>{c.unread > 99 ? '99+' : c.unread}</span> : null}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
