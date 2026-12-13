'use client';

import { MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { useChatUnread } from '../hooks/use-chat-unread';

/** Header link to Messages with the number of chats that have something new. Hidden for guests. */
export function ChatBell() {
  const { unread, signedIn } = useChatUnread();
  if (!signedIn) return null;
  return (
    <Link href="/chat" className="tap relative inline-grid size-11 place-items-center rounded-full text-foreground transition-colors hover:bg-muted" aria-label={unread ? `Messages, ${unread} with new messages` : 'Messages'}>
      <MessageCircle className="size-5" aria-hidden="true" />
      {unread ? <span aria-hidden="true" className="absolute right-1.5 top-1.5 grid min-w-[1.1rem] place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-[1.1rem] text-white">{unread > 99 ? '99+' : unread}</span> : null}
    </Link>
  );
}
