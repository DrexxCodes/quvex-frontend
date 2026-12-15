import Link from 'next/link';
import { formatDate } from '@/lib/format';
import type { Review } from '../types';
import { Stars } from './Stars';

/** One review on a store page: who, when, stars, the words, and what they bought (linked while the product is still listed). */
export function ReviewCard({ review }: { review: Review }) {
  return (
    <li className="space-y-2 py-5">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary-soft-foreground">{review.reviewerName[0]?.toUpperCase()}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{review.reviewerName}</p>
          <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}{review.editedAt ? ' · edited' : ''}</p>
        </div>
        <Stars value={review.rating} size={16} />
      </div>
      {review.body ? <p className="whitespace-pre-line text-sm leading-relaxed">{review.body}</p> : null}
      {review.items.length ? (
        <p className="text-xs text-muted-foreground">
          {review.items[0]?.kind === 'lodge' ? 'Booked' : 'Bought'}:{' '}
          {review.items.map((it, i) => {
            const href = it.lodgeSlug ? `/lodges/${it.lodgeSlug}` : it.productId ? `/product/${it.productId}` : null;
            return (
              <span key={`${it.productId ?? it.lodgeSlug ?? 'x'}-${i}`}>
                {i > 0 ? ', ' : ''}
                {href ? <Link href={href} className="font-medium text-primary hover:underline">{it.title}</Link> : <span>{it.title}</span>}
              </span>
            );
          })}
        </p>
      ) : null}
    </li>
  );
}
