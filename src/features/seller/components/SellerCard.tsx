import { BadgeCheck, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Avatar } from '@/components/avatars';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { formatDate, plural } from '@/lib/format';
import { KIND_LABEL } from '../constants';
import { storePath } from '../lib/username';
import type { SellerBrief } from '../types';
import { RatingLine } from './RatingLine';

/** The seller block on a product page: who sells this, how established they are, and a way into their store. */
export function SellerCard({ seller }: { seller: SellerBrief }) {
  return (
    <Link href={storePath(seller.username)} aria-label={`Visit ${seller.storeName}'s store`} className="flex items-center gap-3 rounded-card bg-soft p-3 hover:bg-muted">
      <Avatar seed={seller.username} kind="seller" src={seller.logoUrl} size={44} />
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-sm font-semibold">{seller.storeName}</span>
          {seller.active ? <BadgeCheck className="size-4 shrink-0 text-primary" aria-label="Active seller" /> : null}
          <VerifiedBadge kind={seller.badge} compact />
        </span>
        <span className="block truncate text-xs text-muted-foreground">@{seller.username} · {KIND_LABEL[seller.kind]}</span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
          <RatingLine rating={seller.rating} />
          <span className="text-xs text-muted-foreground">{plural(seller.productCount, 'product')}</span>
          <span className="text-xs text-muted-foreground">Since {formatDate(seller.joinedAt, { month: 'short', year: 'numeric' })}</span>
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}
