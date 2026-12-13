'use client';

import { ArrowLeft, Bell, BellOff, Flag, Info, Loader2, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { useAuthedApi } from '@/features/orders/hooks/use-api';
import { chatApi } from '../api';
import { PAYMENT_WARNING } from '../constants';
import { useChat } from '../hooks/chat-context';
import { useThread } from '../hooks/use-thread';
import { chatTitle, groupByDay, hasDetails } from '../lib/messages';
import type { Attachment, Conversation, ConversationDetail } from '../types';
import { AttachmentCard } from './AttachmentCard';
import { CatalogSheet } from './CatalogSheet';
import { ChatAvatar } from './ChatAvatar';
import { Composer } from './Composer';
import { MessageBubble } from './MessageBubble';

interface Props {
  conversation: Conversation;
  detail: ConversationDetail | null;
  detailsOpen: boolean;
  onToggleDetails: () => void;
  onReport: () => void;
  onOpenItem: (a: Attachment) => void;
  onMute: () => void;
}

/** The middle pane: header, the payment warning, the messages (grouped by day) and the composer. */
export function Thread({ conversation, detail, detailsOpen, onToggleDetails, onReport, onOpenItem, onMute }: Props) {
  const { run } = useAuthedApi();
  const { canAttach, patch } = useChat();
  const t = useThread(conversation);
  const [catalog, setCatalog] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const restore = useRef<number | null>(null);
  const lastId = t.messages.at(-1)?.id;
  const lastMine = t.messages.at(-1)?.senderMemberId === conversation.myMemberId;
  const groups = useMemo(() => groupByDay(t.messages), [t.messages]);
  const people = useMemo(() => new Map((detail?.members ?? []).map((m) => [m.memberId, m])), [detail]);
  const room = conversation.kind === 'group';
  const closed = conversation.status === 'closed';
  const details = hasDetails(conversation);

  // stay at the bottom for new messages (unless the reader scrolled up); keep position when older ones are added on top
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (restore.current !== null) {
      el.scrollTop = el.scrollHeight - restore.current;
      restore.current = null;
    } else if (stick.current || lastMine) {
      el.scrollTop = el.scrollHeight;
    }
  }, [t.messages.length, lastId, lastMine, t.loading]);
  useEffect(() => {
    stick.current = true;
  }, [conversation.id]);

  // read marks: when the chat is open, visible and has something new from someone else
  const needsRead = conversation.unread > 0 || (lastId && !lastMine && !lastId.startsWith('local-'));
  useEffect(() => {
    if (!needsRead || t.loading) return;
    const timer = setTimeout(() => {
      if (document.visibilityState !== 'visible') return;
      run((tok) => chatApi.read(tok, conversation.id)).then(() => patch(conversation.id, { unread: 0 })).catch(() => undefined);
    }, 600);
    return () => clearTimeout(timer);
  }, [needsRead, lastId, t.loading, conversation.id, run, patch]);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };
  const older = () => {
    const el = scroller.current;
    if (el) restore.current = el.scrollHeight;
    void t.loadOlder();
  };

  const subtitle = room ? `${conversation.memberCount} people` : (conversation.peer?.username ? `@${conversation.peer.username}` : null);
  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <header className="flex items-center gap-2 border-b border-border/60 px-3 py-2.5">
        <Link href="/chat" className="tap inline-grid size-10 shrink-0 place-items-center rounded-full hover:bg-muted lg:hidden" aria-label="Back to chats"><ArrowLeft className="size-5" aria-hidden="true" /></Link>
        <button type="button" onClick={details ? onToggleDetails : undefined} disabled={!details} className="flex min-w-0 flex-1 items-center gap-3 rounded-card text-left" aria-label={details ? 'Show details' : undefined}>
          <ChatAvatar conversation={conversation} size={42} />
          <span className="min-w-0">
            <span className="flex items-center gap-1.5"><span className="truncate text-base font-bold">{chatTitle(conversation)}</span>{!room ? <VerifiedBadge kind={conversation.peer?.badge} compact className="hidden sm:inline-flex" /> : null}</span>
            {subtitle ? <span className="block truncate text-xs text-muted-foreground">{subtitle}</span> : null}
          </span>
        </button>
        <Button variant="ghost" size="icon" onClick={onReport} aria-label="Report"><Flag className="size-5" aria-hidden="true" /></Button>
        {details ? (
          <Button variant={detailsOpen ? 'soft' : 'ghost'} size="icon" onClick={onToggleDetails} aria-label="Details" aria-pressed={detailsOpen}><Info className="size-5" aria-hidden="true" /></Button>
        ) : (
          <Button variant="ghost" size="icon" onClick={onMute} aria-label={conversation.muted ? 'Unmute notifications' : 'Mute notifications'}>{conversation.muted ? <Bell className="size-5" aria-hidden="true" /> : <BellOff className="size-5" aria-hidden="true" />}</Button>
        )}
      </header>

      <div role="note" className="flex items-start gap-2 border-b border-warning/20 bg-warning-soft px-4 py-2 text-xs text-warning">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p className="flex-1 leading-snug">{PAYMENT_WARNING}</p>
        <button type="button" onClick={onReport} className="shrink-0 font-semibold underline">Report</button>
      </div>

      <div ref={scroller} onScroll={onScroll} className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain bg-soft px-3 py-4 sm:px-5" aria-live="polite" aria-label="Messages">
        {conversation.context ? (
          <div className="mx-auto mb-3 max-w-sm space-y-1">
            <p className="text-center text-xs text-muted-foreground">This chat started from</p>
            <Link href={conversation.context.href}><AttachmentCard item={{ type: conversation.context.type === 'seller' ? 'product' : conversation.context.type, id: conversation.context.id, title: conversation.context.title, subtitle: null, priceKobo: null, priceNote: null, imageUrl: conversation.context.imageUrl, href: conversation.context.href }} /></Link>
          </div>
        ) : null}
        {t.hasMore ? <div className="flex justify-center pb-2"><Button variant="outline" size="sm" onClick={older} disabled={t.loadingOlder}>{t.loadingOlder ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}Load earlier messages</Button></div> : null}
        {t.loading && !t.messages.length ? (
          <div className="space-y-3" aria-busy="true"><Skeleton className="h-12 w-2/3 rounded-2xl" /><Skeleton className="ml-auto h-12 w-1/2 rounded-2xl" /><Skeleton className="h-12 w-3/5 rounded-2xl" /></div>
        ) : null}
        {!t.loading && !t.messages.length && !t.error ? <p className="py-10 text-center text-sm text-muted-foreground">No messages yet. Say hello.</p> : null}
        {groups.map((g) => (
          <section key={g.key} className="space-y-1.5">
            <h3 className="sticky top-0 z-[1] mx-auto my-2 w-fit rounded-full bg-card/90 px-3 py-1 text-xs font-medium text-muted-foreground shadow-card backdrop-blur">{g.label}</h3>
            {g.items.map((m, i) => {
              const prev = g.items[i - 1];
              const mine = m.senderMemberId === conversation.myMemberId;
              return <MessageBubble key={m.id} message={m} mine={mine} sender={m.senderMemberId ? (people.get(m.senderMemberId) ?? null) : null} showSender={room && (!prev || prev.senderMemberId !== m.senderMemberId)} onOpenItem={onOpenItem} onRetry={(x) => void t.retry(x)} onDismiss={t.dismiss} />;
            })}
          </section>
        ))}
      </div>

      {t.error ? <p role="alert" className="border-t border-danger/20 bg-danger-soft px-4 py-2 text-sm text-danger">{t.error}</p> : null}
      <Composer disabled={closed} closedNote="This room is closed." canAttach={canAttach} onSend={(body) => void t.send(body)} onAttach={() => setCatalog(true)} />
      <CatalogSheet open={catalog} onOpenChange={setCatalog} onView={onOpenItem} onSend={async (item) => { await t.send('', item); }} />
    </div>
  );
}

