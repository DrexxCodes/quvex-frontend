import { BadgeCheck } from 'lucide-react';
import Image from 'next/image';
import { Avatar } from '@/components/avatars';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { Badge } from '@/components/ui/Badge';
import { ReportButton } from '@/features/roommates';
import { formatDate, plural } from '@/lib/format';
import { KIND_LABEL } from '../constants';
import type { SellerProfile } from '../types';
import { RatingLine } from './RatingLine';

export function StoreHeader({ seller }: { seller: SellerProfile }) {
  return (
    <header className="overflow-hidden rounded-panel border border-border/60 bg-card">
      <div className="relative h-28 bg-primary-soft sm:h-44">
        {seller.bannerUrl ? <Image src={seller.bannerUrl} alt="" fill priority sizes="(min-width:1280px) 1200px, 100vw" className="object-cover" /> : null}
      </div>
      <div className="px-4 pb-5 sm:px-6">
        <div className="-mt-9 flex items-end gap-4 sm:-mt-11">
          <Avatar seed={seller.username} kind="seller" src={seller.logoUrl} size={80} className="size-[72px] border-4 border-card sm:size-20" />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <h1 className="flex flex-wrap items-center gap-2 text-xl font-bold sm:text-2xl">{seller.storeName}<VerifiedBadge kind={seller.badge} /></h1>
          {seller.active ? <Badge tone="success"><BadgeCheck className="size-3.5" aria-hidden="true" />Active</Badge> : <Badge tone="warning">Not taking orders</Badge>}
        </div>
        <p className="text-sm text-muted-foreground">@{seller.username} · {KIND_LABEL[seller.kind]}</p>
        <div className="mt-2"><ReportButton targetType="seller" targetId={seller.id} label="Report this store" /></div>
        {seller.bio ? <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-relaxed">{seller.bio}</p> : null}
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <div><dt className="text-xs text-muted-foreground">Products</dt><dd className="font-semibold">{seller.productCount}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Sold</dt><dd className="font-semibold">{plural(seller.soldCount, 'item')}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Rating</dt><dd><RatingLine rating={seller.rating} /></dd></div>
          <div><dt className="text-xs text-muted-foreground">Member since</dt><dd className="font-semibold">{formatDate(seller.joinedAt, { month: 'long', year: 'numeric' })}</dd></div>
        </dl>
      </div>
    </header>
  );
}
