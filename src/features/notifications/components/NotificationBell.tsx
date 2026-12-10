'use client';

import { Bell } from 'lucide-react';
import Link from 'next/link';
import { useUnread } from '../hooks/use-unread';

/** Header bell with the live unread count. Hidden for guests. */
export function NotificationBell() {
  const { unread, signedIn } = useUnread();
  if (!signedIn) return null;
  return (
    <Link href="/notifications" className="tap relative inline-grid size-11 place-items-center rounded-full text-foreground transition-colors hover:bg-muted" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}>
      <Bell className="size-5" aria-hidden="true" />
      {unread ? (
        <span aria-hidden="true" className="absolute right-1.5 top-1.5 grid min-w-[1.1rem] place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-[1.1rem] text-white">
          {unread > 99 ? '99+' : unread}
        </span>
      ) : null}
    </Link>
  );
}
