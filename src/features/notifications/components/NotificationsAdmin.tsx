'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { useCan } from '@/features/iam';
import { AdminCompose } from './AdminCompose';
import { AdminHistory } from './AdminHistory';
import { AdminStatus } from './AdminStatus';

/** Admin: is push working, write to one person or a group, and what was sent before. */
export function NotificationsAdmin() {
  const canSend = useCan('notifications.send');
  // bumped after every send so the history reloads
  const [sentCount, setSentCount] = useState(0);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <p className="text-sm text-muted-foreground">Send a message to one person or a group. It shows in their notification list and as a push on every device that has notifications turned on.</p>
      </div>
      <AdminStatus refreshKey={sentCount} />
      {canSend ? <AdminCompose onSent={() => setSentCount((n) => n + 1)} /> : <Card className="p-4 text-sm text-muted-foreground">You can see what was sent, but you do not have permission to send.</Card>}
      <AdminHistory reloadKey={sentCount} />
    </div>
  );
}
