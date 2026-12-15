'use client';

import { Trash2 } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { formatDate, plural } from '@/lib/format';
import { reviewsAdminApi } from '../api';
import type { AdminReview, SellerRating } from '../types';
import { Stars } from './Stars';

const when = (iso: string) => formatDate(iso, { day: 'numeric', month: 'short', year: 'numeric' });

/** Inside a business's admin sheet: every review of the store, and a way to remove one. The reviewer is told why. */
export function AdminBusinessReviews({ businessId }: { businessId: string }) {
  const { run, signedIn } = useAuthedApi();
  const load = useCallback((cursor: string | null) => run((t) => reviewsAdminApi.list(t, businessId, cursor)), [run, businessId]);
  const list = usePaged<AdminReview, { summary: SellerRating | null }>(load, businessId, signedIn);
  const [removing, setRemoving] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const summary = list.extra?.summary ?? null;

  function start(id: string) {
    setRemoving(id);
    setReason('');
    setError(null);
  }

  async function remove(id: string) {
    if (reason.trim().length < 3) return setError('Give a reason (at least 3 characters). The reviewer reads it.');
    setBusy(true);
    setError(null);
    try {
      await run((t) => reviewsAdminApi.remove(t, id, reason.trim()));
      setRemoving(null);
      await list.refresh();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Reviews" className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold">Reviews</h3>
        {summary ? <p className="flex items-center gap-2 text-sm"><Stars value={summary.average} size={14} /><span className="font-medium tabular-nums">{summary.average.toFixed(1)}</span><span className="text-muted-foreground">({plural(summary.count, 'review')})</span></p> : <p className="text-xs text-muted-foreground">No ratings yet</p>}
      </div>
      {list.error ? (
        <div role="alert" className="space-y-2"><p className="text-sm text-danger">{list.error}</p><Button size="sm" variant="outline" onClick={() => void list.refresh()}>Try again</Button></div>
      ) : list.loading && !list.items.length ? (
        <Skeleton className="h-20 rounded-card" />
      ) : !list.items.length ? (
        <p className="text-sm text-muted-foreground">No reviews yet.</p>
      ) : (
        <ul className="space-y-2">
          {list.items.map((r) => (
            <li key={r.id} className={`space-y-2 rounded-card px-3 py-3 text-sm ${r.removed ? 'bg-muted/40 opacity-75' : 'bg-muted/60'}`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Stars value={r.rating} size={14} />
                <span className="font-medium">{r.reviewerName}</span>
                <span className="text-xs text-muted-foreground">{r.reviewerEmail ?? 'No email'} · {r.reference} · {when(r.createdAt)}{r.editedAt ? ' · edited' : ''}</span>
                {r.removed ? <Badge tone="danger">Removed</Badge> : null}
              </div>
              {r.body ? <p className="whitespace-pre-line">{r.body}</p> : <p className="text-muted-foreground">No written review</p>}
              {r.titles.length ? <p className="text-xs text-muted-foreground">{r.kind === 'lodge' ? 'Booked' : 'Bought'}: {r.titles.join(', ')}</p> : null}
              {r.removed ? (
                <p className="text-xs text-muted-foreground">Removed {when(r.removed.at)} · reason: {r.removed.reason}</p>
              ) : removing === r.id ? (
                <div className="space-y-2 border-t border-border pt-2">
                  <label htmlFor={`rm-${r.id}`} className="text-xs font-medium">Reason (the reviewer sees this)</label>
                  <Textarea id={`rm-${r.id}`} rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Abusive language, or not about this seller" className="min-h-20" />
                  {error ? <p role="alert" className="text-xs text-danger">{error}</p> : null}
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => setRemoving(null)}>Cancel</Button>
                    <Button size="sm" variant="danger" loading={busy} onClick={() => void remove(r.id)}>Remove review</Button>
                  </div>
                </div>
              ) : (
                <Button size="sm" variant="ghost" onClick={() => start(r.id)}><Trash2 className="size-4" aria-hidden="true" />Remove</Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {list.hasMore ? <Button size="sm" variant="outline" loading={list.more} onClick={list.loadMore}>Show more</Button> : null}
    </section>
  );
}
