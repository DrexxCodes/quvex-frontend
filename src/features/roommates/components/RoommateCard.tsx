import { CalendarDays, MapPin, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Avatar } from '@/components/avatars';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { formatDate, formatNaira } from '@/lib/format';
import { PREFERRED_LABEL } from '../constants';
import type { RoommateCardData } from '../types';

export function RoommateCard({ post, priority = false }: { post: RoommateCardData; priority?: boolean }) {
  return (
    <Link href={`/lodges/roommates/${post.ref}`} className="group block overflow-hidden rounded-[1.5rem] border border-border/60 bg-card p-2 transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="relative block aspect-[4/3] overflow-hidden rounded-[1.1rem] bg-muted">
        {post.coverUrl ? <Image src={post.coverUrl} alt="" fill priority={priority} sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw" className="object-cover transition-transform duration-300 group-hover:scale-105" /> : <span className="grid size-full place-items-center text-muted-foreground"><Users className="size-8" aria-hidden="true" /></span>}
        <span className="glass absolute left-2 top-2 rounded-full px-2.5 py-1 text-xs font-medium">{PREFERRED_LABEL[post.preferredGender]}</span>
      </span>
      <span className="block space-y-1.5 px-2 pb-2 pt-3">
        <span className="block text-lg font-bold tabular-nums">{formatNaira(post.rentSplitKobo)}<span className="text-xs font-normal text-muted-foreground"> / your share</span></span>
        <span className="flex items-center gap-1 truncate text-sm font-medium"><MapPin className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />{post.zone}, {post.campus}</span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground"><CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />Move in {formatDate(post.moveInDate)}</span>
        <span className="flex items-center gap-2 pt-1"><Avatar seed={post.author.avatarSeed} size={22} /><span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{post.author.name}</span><VerifiedBadge kind={post.author.badge} compact /></span>
      </span>
    </Link>
  );
}

export function RoommateGrid({ items }: { items: RoommateCardData[] }) {
  return <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">{items.map((p, i) => <li key={p.id}><RoommateCard post={p} priority={i < 4} /></li>)}</ul>;
}
