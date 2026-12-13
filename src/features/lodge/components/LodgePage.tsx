'use client';

import { AlertTriangle, BedDouble, CalendarClock, MapPin, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/avatars';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { ReportButton } from '@/features/roommates';
import { ContactBox } from './ContactBox';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { StateCard } from '@/features/catalog/components/StateCard';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { ApiError } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { lodgeApi } from '../api';
import { AVAILABILITY_COPY, ROOM_LABEL } from '../constants';
import type { LodgeDetail } from '../types';
import { BookingSheet } from './BookingSheet';
import { EscrowExplainer } from './EscrowExplainer';
import { Gallery } from './Gallery';
import { PriceBreakdown } from './PriceBreakdown';
import { StartChatButton } from '@/features/chat';

/** One lodge. Photos and facts on the left, the price and the Book button on the right (a sticky bar on phones). */
export function LodgePage({ slug }: { slug: string }) {
  const router = useRouter();
  const { token, ready } = useAuthedApi();
  const [lodge, setLodge] = useState<LodgeDetail | null>(null);
  const [error, setError] = useState<{ missing: boolean; text: string } | null>(null);
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let live = true;
    lodgeApi.detail(slug, token).then((l) => live && setLodge(l)).catch((e) => live && setError({ missing: e instanceof ApiError && e.status === 404, text: errorText(e) }));
    return () => { live = false; };
  }, [slug, token, ready]);

  if (error) return <div className="mx-auto max-w-xl py-10"><StateCard icon={BedDouble} title={error.missing ? 'Lodge not found' : 'Could not load this lodge'} body={error.missing ? 'It may have been removed.' : error.text} action={<Button variant="outline" onClick={() => router.push('/lodges')}>Browse lodges</Button>} /></div>;
  if (!lodge) return <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.2fr_1fr]" aria-busy="true"><Skeleton className="aspect-[4/3] rounded-card" /><Skeleton className="h-72 rounded-card" /></div>;

  const unavailable = lodge.availability !== 'available' ? AVAILABILITY_COPY[lodge.availability] : null;
  const place = [lodge.zone, lodge.campus, lodge.institution, lodge.state].filter(Boolean).join(', ');

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-24 lg:pb-0">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Gallery media={lodge.media} title={lodge.title} />

        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">{lodge.roomType ? <Badge tone="info">{ROOM_LABEL[lodge.roomType]}</Badge> : null}<VerifiedBadge kind={lodge.agentInfo.badge} /></div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{lodge.title}</h1>
            <p className="flex items-start gap-1.5 text-sm text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{place || 'Location on request'}{lodge.address ? `, ${lodge.address}` : ''}</p>
          </div>

          <Card className="space-y-4">
            <PriceBreakdown rent={lodge.annualRentKobo} caution={lodge.cautionFeeKobo} agency={lodge.agencyFeeKobo} service={lodge.quote.serviceFeeKobo} total={lodge.quote.totalKobo} />
            {unavailable ? (
              <div role="status" className="rounded-card bg-warning-soft p-3 text-sm"><p className="font-medium text-warning">{unavailable.title}</p><p className="text-muted-foreground">{unavailable.body}</p></div>
            ) : (
              <Button size="lg" className="hidden w-full lg:inline-flex" onClick={() => setSheet(true)}>Book with escrow</Button>
            )}
            {lodge.expiresAt && !unavailable ? <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarClock className="size-3.5" aria-hidden="true" />Listed until {formatDate(lodge.expiresAt)}</p> : null}
          </Card>

          <div className="flex items-start gap-3 rounded-card border border-warning/30 bg-warning-soft p-4 text-sm" role="note">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
            <p><span className="font-semibold">Stay safe.</span> Never pay an agent directly, and never pay before you see the lodge or without going through Quvex. Money paid outside the app cannot be recovered.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          {lodge.description ? <section className="space-y-2"><h2 className="text-lg font-semibold tracking-tight">About this lodge</h2><p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{lodge.description}</p></section> : null}
          {lodge.amenities.length ? <section className="space-y-2"><h2 className="text-lg font-semibold tracking-tight">What is included</h2><ul className="flex flex-wrap gap-2">{lodge.amenities.map((a) => <li key={a} className="rounded-full bg-muted px-3 py-1.5 text-sm">{a}</li>)}</ul></section> : null}
          <Card className="flex items-center gap-4">
            <Avatar seed={lodge.agentInfo.username} kind="seller" src={lodge.agentInfo.logoUrl} size={48} />
            <div className="min-w-0 flex-1"><p className="flex items-center gap-2 truncate font-medium">{lodge.agentInfo.storeName}</p><p className="truncate text-sm text-muted-foreground">@{lodge.agentInfo.username} · on Quvex since {formatDate(lodge.agentInfo.joinedAt, { month: 'short', year: 'numeric' })}</p></div>
            <Link href={`/seller/@${lodge.agentInfo.username}`} className="tap text-sm font-medium text-primary">View store</Link>
            <ReportButton targetType="lodge" targetId={lodge.id} />
          </Card>
          {!unavailable ? <StartChatButton target={{ type: 'lodge', id: lodge.id }} label="Chat with the agent" className="w-full" /> : null}
          {!unavailable ? <ContactBox lodge={lodge} /> : null}
          <p className="flex items-start gap-2 text-xs text-muted-foreground"><AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />You can talk to the agent first. To be protected, pay only through Quvex escrow.</p>
        </div>
        <EscrowExplainer days={lodge.autoReleaseDays} />
      </div>

      {!unavailable ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-5xl items-center gap-3"><div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">Total</p><p className="font-bold tabular-nums">{new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(lodge.quote.totalKobo / 100)}</p></div><Button size="lg" onClick={() => setSheet(true)}>Book with escrow</Button></div>
        </div>
      ) : null}

      <BookingSheet lodge={lodge} open={sheet} onClose={() => setSheet(false)} />
    </div>
  );
}
