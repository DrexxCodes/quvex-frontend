'use client';

import { CalendarDays, MapPin, MessageCircle, Phone, ShieldAlert, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/avatars';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { StateCard } from '@/features/catalog/components/StateCard';
import { Gallery } from '@/features/lodge/components/Gallery';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { ApiError } from '@/lib/api';
import { formatDate, formatNaira } from '@/lib/format';
import { roommatesApi } from '../api';
import { GENDER_LABEL, PREFERRED_LABEL, SAFETY_POINTS, STATUS_LABEL } from '../constants';
import type { RoommatePostData } from '../types';
import { ReportButton } from './ReportSheet';
import { StartChatButton } from '@/features/chat';

/** One roommate post. The phone numbers are not here: a signed-in person asks for them, and that is logged. */
export function RoommatePage({ reference }: { reference: string }) {
  const router = useRouter();
  const { run, token, ready, signedIn } = useAuthedApi();
  const [post, setPost] = useState<RoommatePostData | null>(null);
  const [error, setError] = useState<{ missing: boolean; text: string } | null>(null);
  const [contact, setContact] = useState<{ phone: string; whatsapp: string | null; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    let live = true;
    roommatesApi.post(reference, token).then((p) => live && setPost(p)).catch((e) => live && setError({ missing: e instanceof ApiError && e.status === 404, text: errorText(e) }));
    return () => { live = false; };
  }, [reference, token, ready]);

  async function reveal() {
    if (!signedIn) return router.push(`/login?next=${encodeURIComponent(`/lodges/roommates/${reference}`)}`);
    setBusy(true); setContactError(null);
    try { setContact(await run((t) => roommatesApi.contact(t, reference))); } catch (e) { setContactError(errorText(e)); } finally { setBusy(false); }
  }

  if (error) return <div className="mx-auto max-w-xl py-10"><StateCard icon={Users} title={error.missing ? 'Post not found' : 'Could not load this post'} body={error.missing ? 'It may have been removed.' : error.text} action={<Button variant="outline" onClick={() => router.push('/lodges/roommates')}>Back to the feed</Button>} /></div>;
  if (!post) return <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.2fr_1fr]" aria-busy="true"><Skeleton className="aspect-[4/3] rounded-card" /><Skeleton className="h-72 rounded-card" /></div>;

  const open = post.status === 'active';
  const media = post.photos.map((url, i) => ({ id: `${i}`, kind: 'image' as const, url, sortOrder: i }));
  const wa = contact?.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/\D/g, '').replace(/^0/, '234')}?text=${encodeURIComponent(contact.message)}` : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Gallery media={media} title={`Bedspace in ${post.zone}`} />
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2"><Badge tone="info">{PREFERRED_LABEL[post.preferredGender]}</Badge><Badge tone="neutral">Ref #{post.ref}</Badge>{!open ? <Badge tone="warning">{STATUS_LABEL[post.status]}</Badge> : null}</div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Bedspace in {post.zone}</h1>
            <p className="flex items-start gap-1.5 text-sm text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{post.apartmentArea}, {post.campus}, {post.state}</p>
          </div>

          <Card className="space-y-4">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Your share of the rent</dt><dd className="text-lg font-bold tabular-nums">{formatNaira(post.rentSplitKobo)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="flex items-center gap-1.5 text-muted-foreground"><CalendarDays className="size-4" aria-hidden="true" />Move in</dt><dd>{formatDate(post.moveInDate)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Posted by</dt><dd>{GENDER_LABEL[post.ownGender]}</dd></div>
            </dl>
            {!open ? <p role="status" className="rounded-card bg-warning-soft p-3 text-sm text-muted-foreground">{post.status === 'filled' ? 'This bedspace has been filled.' : post.status === 'expired' ? 'This post has expired.' : 'This post is not open.'}</p>
            : contact ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2"><a href={`tel:${contact.phone}`} className="tap inline-flex items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"><Phone className="size-4" aria-hidden="true" />Call</a>{wa ? <a href={wa} target="_blank" rel="noreferrer noopener" className="tap inline-flex items-center gap-2 rounded-full bg-success-soft px-5 text-sm font-medium text-success"><MessageCircle className="size-4" aria-hidden="true" />WhatsApp</a> : null}</div>
                <p className="text-xs text-muted-foreground">The WhatsApp message already has this post&apos;s reference in it.</p>
              </div>
            ) : (
              <div className="space-y-2"><Button size="lg" className="w-full" loading={busy} onClick={() => void reveal()}>{signedIn ? 'Show contact details' : 'Sign in to contact'}</Button>{contactError ? <p role="alert" className="text-sm text-danger">{contactError}</p> : null}</div>
            )}
          </Card>

          <div className="flex items-start gap-3 rounded-card border border-warning/30 bg-warning-soft p-4 text-sm" role="note"><ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" /><div className="space-y-1"><p className="font-semibold">Stay safe</p><ul className="space-y-1 text-muted-foreground">{SAFETY_POINTS.map((p) => <li key={p}>• {p}</li>)}</ul></div></div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          {post.houseNotes ? <section className="space-y-2"><h2 className="text-lg font-semibold tracking-tight">About the house</h2><p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{post.houseNotes}</p></section> : null}
          <Card className="flex items-center gap-4"><Avatar seed={post.author.avatarSeed} size={48} /><div className="min-w-0 flex-1 space-y-1"><p className="truncate font-medium">{post.author.name}</p><VerifiedBadge kind={post.author.badge} /></div><ReportButton targetType="roommate_post" targetId={post.id} /></Card>
          {open ? <StartChatButton target={{ type: 'roommate_post', id: post.id }} label={`Chat with ${post.author.name}`} className="w-full" /> : null}
        </div>
      </div>
    </div>
  );
}
