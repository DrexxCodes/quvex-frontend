'use client';

import { MessageCircle } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/cn';
import { chatApi } from '../api';
import { ChatProvider, useChat } from '../hooks/chat-context';
import { hasDetails } from '../lib/messages';
import type { Attachment, Conversation, ConversationDetail } from '../types';
import { AttachmentSheet } from './AttachmentSheet';
import { ConversationList } from './ConversationList';
import { DetailsPanel } from './DetailsPanel';
import { ReportSheet } from './ReportSheet';
import { RoomSheet } from './RoomSheets';
import { Thread } from './Thread';

const ID = /^\/chat\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:\/|$)/i;

/**
 * All three panes live here, above the pages, so the list, the open thread and the live connection are kept while you move between chats.
 * The route only decides which chat is open (/chat or /chat/:id). Phones show one pane at a time; large screens show list + thread,
 * and the details pane when it is opened.
 */
export function ChatShell() {
  const pathname = usePathname();
  const activeId = ID.exec(pathname)?.[1] ?? null;
  return (
    <ChatProvider activeId={activeId}>
      <Panes activeId={activeId} />
    </ChatProvider>
  );
}

function Panes({ activeId }: { activeId: string | null }) {
  const { run, signedIn } = useAuthedApi();
  const router = useRouter();
  const chat = useChat();
  const wide = useMediaQuery('(min-width: 1280px)');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [roomOpen, setRoomOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [report, setReport] = useState<{ open: boolean; memberId: string | null }>({ open: false, memberId: null });
  const [item, setItem] = useState<Attachment | null>(null);
  const [detail, setDetail] = useState<ConversationDetail | null>(null);
  const [missing, setMissing] = useState<string | null>(null);

  const found = activeId ? chat.conversations.find((c) => c.id === activeId) : undefined;

  // a chat opened by link that is not in the first page of the list: fetch it
  useEffect(() => {
    if (!activeId || found || chat.loading || !signedIn) return;
    let alive = true;
    run((t) => chatApi.detail(t, activeId))
      .then((d) => alive && (chat.upsert(d.conversation), setDetail(d)))
      .catch((e: unknown) => alive && setMissing(errorText(e)));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, found, chat.loading, signedIn, run]);

  const loadDetail = useCallback(() => {
    if (!activeId || !signedIn) return;
    run((t) => chatApi.detail(t, activeId)).then((d) => { setDetail(d); chat.patch(activeId, d.conversation); }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, signedIn, run]);
  const [detailFor, setDetailFor] = useState<string | null>(null);
  if (detailFor !== activeId) {
    setDetailFor(activeId);
    setDetail(null);
    setMissing(null);
  }
  useEffect(() => {
    if (activeId) loadDetail();
  }, [activeId, loadDetail]);

  const conversation: Conversation | null = found ?? null;
  const left = () => {
    if (activeId) chat.remove(activeId);
    setDetailsOpen(false);
    router.push('/chat');
  };
  const toggleMute = () => {
    if (!conversation) return;
    const next = !conversation.muted;
    chat.patch(conversation.id, { muted: next });
    run((t) => chatApi.mute(t, conversation.id, next)).catch(() => chat.patch(conversation.id, { muted: !next }));
  };

  const panel = conversation && hasDetails(conversation) ? (
    <DetailsPanel
      key={conversation.id}
      conversation={conversation}
      detail={detail}
      onClose={() => setDetailsOpen(false)}
      onOpenItem={setItem}
      onReport={(memberId) => setReport({ open: true, memberId })}
      onMute={toggleMute}
      onAddPeople={() => setAddOpen(true)}
      onChanged={() => { loadDetail(); void chat.reload(); }}
      onLeft={left}
    />
  ) : null;

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] w-full max-w-[1600px] lg:gap-3 lg:p-3">
      <aside className={cn('min-h-0 w-full bg-card lg:w-[22rem] lg:shrink-0 lg:rounded-panel lg:border lg:border-border/60 lg:shadow-card', activeId ? 'hidden lg:block' : 'block')} aria-label="Chats">
        <ConversationList conversations={chat.conversations} activeId={activeId} loading={chat.loading} error={chat.error} onRetry={() => void chat.reload()} onNewRoom={() => setRoomOpen(true)} />
      </aside>

      <section className={cn('min-h-0 min-w-0 flex-1 bg-card lg:rounded-panel lg:border lg:border-border/60 lg:shadow-card lg:overflow-hidden', activeId ? 'flex' : 'hidden lg:flex')} aria-label="Conversation">
        {conversation ? (
          <Thread key={conversation.id} conversation={conversation} detail={detail} detailsOpen={detailsOpen} onToggleDetails={() => setDetailsOpen((v) => !v)} onReport={() => setReport({ open: true, memberId: null })} onOpenItem={setItem} onMute={toggleMute} />
        ) : activeId ? (
          missing ? (
            <div role="alert" className="m-auto space-y-3 px-6 text-center"><p className="text-sm text-danger">{missing}</p><Button variant="outline" onClick={() => router.push('/chat')}>Back to chats</Button></div>
          ) : (
            <div className="w-full space-y-3 p-6" aria-busy="true"><Skeleton className="h-14" /><Skeleton className="h-40" /></div>
          )
        ) : (
          <div className="m-auto flex max-w-xs flex-col items-center gap-3 px-6 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><MessageCircle className="size-7" aria-hidden="true" /></span>
            <p className="text-lg font-bold">Your messages</p>
            <p className="text-sm text-muted-foreground">Pick a chat on the left, or tap Chat on a product, store, lodge or roommate post to start one.</p>
          </div>
        )}
      </section>

      {detailsOpen && wide && panel ? <aside className="hidden min-h-0 w-80 shrink-0 overflow-hidden rounded-panel border border-border/60 shadow-card xl:block" aria-label="Details">{panel}</aside> : null}
      {!wide ? (
        <Sheet open={detailsOpen && Boolean(panel)} onOpenChange={setDetailsOpen} title="Details" hideTitle size="sm">
          <div className="-mx-1 h-[min(75dvh,42rem)] overflow-hidden rounded-card">{panel}</div>
        </Sheet>
      ) : null}

      <AttachmentSheet item={item} onClose={() => setItem(null)} />
      {conversation ? <ReportSheet open={report.open} onOpenChange={(o) => setReport((r) => ({ ...r, open: o }))} conversation={conversation} members={detail?.members ?? (conversation.peer ? [conversation.peer] : [])} initialMemberId={report.memberId} /> : null}
      <RoomSheet open={roomOpen} onOpenChange={setRoomOpen} conversations={chat.conversations} onDone={(c) => { chat.upsert(c); router.push(`/chat/${c.id}`); }} />
      {conversation ? <RoomSheet open={addOpen} onOpenChange={setAddOpen} conversations={chat.conversations} room={{ id: conversation.id, memberCount: conversation.memberCount }} onDone={(c) => { chat.patch(c.id, c); loadDetail(); }} /> : null}
    </div>
  );
}
