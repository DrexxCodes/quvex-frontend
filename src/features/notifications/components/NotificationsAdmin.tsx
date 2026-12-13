'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { useCan } from '@/features/iam';
import { AdminCompose } from './AdminCompose';
import { AdminHistory } from './AdminHistory';
import { AdminStatus } from './AdminStatus';

/** Admin: is push working, write to one person or a group, and what was sent before. On large screens the form sits beside the history. */
export function NotificationsAdmin() {
  const canSend = useCan('notifications.send');
  // bumped after every send so the history reloads
  const [sentCount, setSentCount] = useState(0);

  return (
    <div className="mx-auto max-w-3xl space-y-5 lg:max-w-4xl xl:max-w-7xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <p className="text-sm text-muted-foreground xl:max-w-3xl">Send a message to one person or a group. It shows in their notification list and as a push on every device that has notifications turned on.</p>
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:gap-8">
        <div className="min-w-0 space-y-5">
          <AdminStatus refreshKey={sentCount} />
          {canSend ? <AdminCompose onSent={() => setSentCount((n) => n + 1)} /> : <Card className="p-4 text-sm text-muted-foreground">You can see what was sent, but you do not have permission to send.</Card>}
        </div>
        <div className="min-w-0">
          <AdminHistory reloadKey={sentCount} />
        </div>
      </div>
    </div>
  );
}
