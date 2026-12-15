'use client';

import { MessageSquareText, RefreshCw, WifiOff } from 'lucide-react';
import { StateCard } from '@/features/catalog';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useInView } from '@/hooks/use-in-view';
import { plural } from '@/lib/format';
import { useReviewPages } from '../hooks/use-review-pages';
import type { ReviewPage } from '../types';
import { ReviewCard } from './ReviewCard';
import { Stars } from './Stars';

/** The "Reviews" tab of a store: the average and total, then every review, newest first. */
export function StoreReviews({ username, initial }: { username: string; initial: ReviewPage | null }) {
  const { items, summary, loaded, hasMore, status, loadMore } = useReviewPages(username, initial);
  const sentinel = useInView<HTMLDivElement>(() => void loadMore(), hasMore && status === 'idle');

  if (loaded && !items.length) return <StateCard icon={MessageSquareText} title="No reviews yet" body="Buyers can rate this store once their order has been delivered." />;
  return (
    <div className="space-y-4">
      {summary ? (
        <div className="flex items-center gap-4 rounded-panel border border-border/60 bg-card p-5 shadow-card">
          <p className="text-4xl font-bold tabular-nums">{summary.average.toFixed(1)}</p>
          <div className="space-y-1">
            <Stars value={summary.average} size={20} />
            <p className="text-sm text-muted-foreground">{plural(summary.count, 'review')}</p>
          </div>
        </div>
      ) : null}
      {items.length ? (
        <ul className="divide-y divide-border/60 rounded-panel border border-border/60 bg-card px-5 shadow-card">{items.map((r) => <ReviewCard key={r.id} review={r} />)}</ul>
      ) : status !== 'error' ? (
        <div className="space-y-3" aria-busy="true"><Skeleton className="h-24 rounded-panel" /><Skeleton className="h-24 rounded-panel" /></div>
      ) : null}
      {status === 'loading' && items.length ? <Skeleton className="h-24 rounded-panel" /> : null}
      {status === 'error' ? <StateCard icon={WifiOff} title="Could not load reviews" body="Check your connection and try again." action={<Button variant="outline" onClick={() => void loadMore()}><RefreshCw className="size-4" aria-hidden="true" />Try again</Button>} /> : null}
      {hasMore ? <div ref={sentinel} aria-hidden="true" className="h-px" /> : null}
    </div>
  );
}
