'use client';

import { useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { formatDate } from '@/lib/format';
import { chatApi } from '../api';
import type { Evidence } from '../types';

/** Admin: the last messages of the reported chat, saved with the report when it was filed. */
export function EvidenceSheet({ reportId, onClose }: { reportId: string | null; onClose: () => void }) {
  const { run, signedIn } = useAuthedApi();
  const [data, setData] = useState<Evidence | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [seen, setSeen] = useState<string | null>(null);
  if (reportId !== seen) {
    setSeen(reportId);
    setData(null);
    setError(null);
  }
  useEffect(() => {
    if (!reportId || !signedIn) return;
    let alive = true;
    run((t) => chatApi.evidence(t, reportId)).then((d) => alive && setData(d)).catch((e: unknown) => alive && setError(errorText(e)));
    return () => {
      alive = false;
    };
  }, [reportId, signedIn, run]);

  return (
    <Sheet open={Boolean(reportId)} onOpenChange={(o) => !o && onClose()} title="Chat evidence" description={data ? `${data.conversationKind === 'group' ? `Room: ${data.conversationName ?? ''}` : 'One-to-one chat'} · saved ${formatDate(data.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}` : undefined} size="md">
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
      {!data && !error ? <div className="space-y-2" aria-busy="true"><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /></div> : null}
      {data ? (
        <div className="space-y-4">
          <section>
            <h3 className="text-sm font-semibold">People</h3>
            <ul className="mt-1 text-sm text-muted-foreground">{data.members.map((m) => <li key={m.memberId}>{m.name}{m.email ? ` · ${m.email}` : ''}</li>)}</ul>
          </section>
          <section>
            <h3 className="text-sm font-semibold">Last {data.messages.length} messages</h3>
            <ol className="mt-2 space-y-2">
              {data.messages.map((m, i) => (
                <li key={i} className="rounded-card bg-soft px-3 py-2 text-sm">
                  <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">{m.from}</span> · {formatDate(m.at, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
                  {m.attachment ? <p className="text-xs font-medium text-primary">Shared: {m.attachment}</p> : null}
                  {m.body ? <p className="whitespace-pre-wrap break-words">{m.body}</p> : null}
                </li>
              ))}
              {!data.messages.length ? <li className="text-sm text-muted-foreground">No messages were saved.</li> : null}
            </ol>
          </section>
        </div>
      ) : null}
    </Sheet>
  );
}
