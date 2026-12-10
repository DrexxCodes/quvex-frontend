import { BedDouble, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { formatNaira } from '@/lib/format';
import { ROOM_LABEL } from '../constants';
import type { LodgeCardData } from '../types';

/** Trendora-style card: big photo, price on top, place underneath. The whole card is one link. */
export function LodgeCard({ lodge, priority = false }: { lodge: LodgeCardData; priority?: boolean }) {
  const place = [lodge.zone, lodge.campus ?? lodge.state].filter(Boolean).join(', ');
  return (
    <Link href={`/lodges/${lodge.slug}`} className="group block overflow-hidden rounded-[1.5rem] border border-border/60 bg-card p-2 transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="relative block aspect-[4/3] overflow-hidden rounded-[1.1rem] bg-muted">
        {lodge.coverUrl ? <Image src={lodge.coverUrl} alt="" fill priority={priority} sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw" className="object-cover transition-transform duration-300 group-hover:scale-105" /> : <span className="grid size-full place-items-center text-muted-foreground"><BedDouble className="size-8" aria-hidden="true" /></span>}
        {lodge.roomType ? <span className="glass absolute left-2 top-2 rounded-full px-2.5 py-1 text-xs font-medium">{ROOM_LABEL[lodge.roomType]}</span> : null}
      </span>
      <span className="block space-y-1 px-2 pb-2 pt-3">
        <span className="block text-lg font-bold tabular-nums">{formatNaira(lodge.totalKobo)}<span className="text-xs font-normal text-muted-foreground"> / year</span></span>
        <span className="block truncate text-sm font-medium">{lodge.title}</span>
        {place ? <span className="flex items-center gap-1 truncate text-xs text-muted-foreground"><MapPin className="size-3.5 shrink-0" aria-hidden="true" />{place}</span> : null}
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="min-w-0 truncate">{lodge.agent.storeName}</span><VerifiedBadge kind={lodge.agent.badge} compact /></span>
      </span>
    </Link>
  );
}

export function LodgeGrid({ items }: { items: LodgeCardData[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {items.map((l, i) => <li key={l.id}><LodgeCard lodge={l} priority={i < 4} /></li>)}
    </ul>
  );
}

export function LodgeGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul aria-hidden="true" className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-[1.5rem] border border-border/60 bg-card p-2">
          <div className="aspect-[4/3] animate-pulse rounded-[1.1rem] bg-muted" />
          <div className="space-y-2 px-2 pb-2 pt-3"><div className="h-4 w-1/2 animate-pulse rounded bg-muted" /><div className="h-3.5 w-4/5 animate-pulse rounded bg-muted" /></div>
        </li>
      ))}
    </ul>
  );
}
