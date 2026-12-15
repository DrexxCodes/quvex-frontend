import { Star } from 'lucide-react';
import Link from 'next/link';
import type { SellerBrief } from '../types';

/** Average and count when the seller has reviews, an honest "No ratings yet" otherwise. With `href` it links to the reviews. */
export function RatingLine({ rating, href }: { rating: SellerBrief['rating']; href?: string }) {
  if (!rating) return <span className="text-xs text-muted-foreground">No ratings yet</span>;
  const body = (
    <>
      <Star className="size-3.5 fill-gold text-gold" aria-hidden="true" />
      <span className="font-semibold">{rating.average.toFixed(1)}</span>
      <span className="text-muted-foreground">({rating.count})</span>
    </>
  );
  return href ? (
    <Link href={href} scroll={false} aria-label={`${rating.average.toFixed(1)} stars from ${rating.count} reviews. See reviews`} className="inline-flex items-center gap-1 text-xs hover:underline">{body}</Link>
  ) : (
    <span className="inline-flex items-center gap-1 text-xs">{body}</span>
  );
}
