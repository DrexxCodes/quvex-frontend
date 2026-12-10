import { Star } from 'lucide-react';
import type { SellerBrief } from '../types';

/** Average and count when the seller has reviews, an honest "No ratings yet" otherwise. */
export function RatingLine({ rating }: { rating: SellerBrief['rating'] }) {
  if (!rating) return <span className="text-xs text-muted-foreground">No ratings yet</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <Star className="size-3.5 fill-gold text-gold" aria-hidden="true" />
      <span className="font-semibold">{rating.average.toFixed(1)}</span>
      <span className="text-muted-foreground">({rating.count})</span>
    </span>
  );
}
