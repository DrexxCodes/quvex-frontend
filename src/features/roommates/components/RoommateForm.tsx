'use client';

import { Check, CircleDashed, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { DatePicker } from '@/components/ui/DatePicker';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { LocationPicker } from '@/features/locations';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { MediaUploader } from '@/features/product/components/MediaUploader';
import { verificationApi } from '@/features/verification/api';
import { isMoney, koboToNairaText, lagosDay, nairaToKobo } from '@/lib/format';
import { GENDER_LABEL, LIMITS, PREFERRED_LABEL } from '../constants';
import type { Gender, MyPost, PostInput, PreferredGender } from '../types';

/** Post or edit a bedspace. Verified Students only; the "apartment is paid" box is a promise an admin can check. */
export function RoommateForm({ initial, onSave, saving }: { initial: MyPost | null; onSave: (i: PostInput) => Promise<void>; saving?: boolean }) {
  const { run, ready, signedIn, userId } = useAuthedApi();
  const [verified, setVerified] = useState<boolean | null>(null);
  const [zoneId, setZoneId] = useState(initial?.zoneId ?? '');
  const [zoneDone, setZoneDone] = useState(Boolean(initial?.zoneId));
  const [area, setArea] = useState(initial?.apartmentArea ?? '');
  const [moveIn, setMoveIn] = useState(initial?.moveInDate ?? '');
  const [share, setShare] = useState(initial ? koboToNairaText(initial.rentSplitKobo) : '');
  const [own, setOwn] = useState<Gender | null>(initial?.ownGender ?? null);
  const [pref, setPref] = useState<PreferredGender | null>(initial?.preferredGender ?? null);
  const [notes, setNotes] = useState(initial?.houseNotes ?? '');
  const [phone, setPhone] = useState(initial?.contactPhone ?? '');
  const [wa, setWa] = useState(initial?.whatsapp ?? '');
  const [photos, setPhotos] = useState<Array<{ kind: 'image' | 'video'; url: string }>>((initial?.photos ?? []).map((url) => ({ kind: 'image' as const, url })));
  const [paid, setPaid] = useState(Boolean(initial));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !signedIn) return;
    run((t) => verificationApi.me(t)).then((m) => setVerified(m.badge === 'student')).catch(() => setVerified(false));
  }, [ready, signedIn, run]);

  const kobo = nairaToKobo(share);
  const checks = [
    { ok: zoneDone && Boolean(zoneId), label: 'Where it is (pick the zone)' }, { ok: area.trim().length >= 3, label: 'Apartment or street' }, { ok: Boolean(moveIn), label: 'Move-in date' },
    { ok: Boolean(kobo && kobo >= 100), label: 'Your share of the rent' }, { ok: Boolean(own && pref), label: 'Genders' }, { ok: /^[0-9+()\-\s]{7,20}$/.test(phone.trim()), label: 'Phone number' },
    { ok: photos.length >= 1, label: 'At least one photo' }, { ok: paid, label: 'Apartment is paid for' },
  ];
  const ready2 = checks.every((c) => c.ok) && isMoney(share);

  async function submit() {
    if (!ready2 || !own || !pref || !kobo) return;
    setBusy(true); setError(null);
    try {
      await onSave({ zoneId, apartmentArea: area.trim(), moveInDate: moveIn, houseNotes: notes.trim(), ownGender: own, preferredGender: pref, rentSplitKobo: kobo, apartmentPaid: true, contactPhone: phone.trim(), whatsapp: wa.trim() || null, photos: photos.map((p) => p.url) });
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }

  if (ready && !signedIn) return <Card className="mx-auto max-w-xl space-y-3 text-center"><h1 className="text-xl font-bold">Sign in to post</h1><p className="text-sm text-muted-foreground">Roommate posts are for Verified Students.</p><Link href="/login?next=/lodges/roommates/new" className="tap font-medium text-primary">Sign in</Link></Card>;
  if (verified === null) return <div className="mx-auto max-w-3xl space-y-4" aria-busy="true"><Skeleton className="h-24 rounded-card" /><Skeleton className="h-96 rounded-card" /></div>;
  if (!verified && !initial) {
    return <Card className="mx-auto max-w-xl space-y-4 text-center"><span className="mx-auto grid size-14 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><ShieldCheck className="size-7" aria-hidden="true" /></span><h1 className="text-xl font-bold">Verify your student ID first</h1><p className="text-sm text-muted-foreground">Only Verified Students can post a bedspace. It takes a minute: an ID photo and a live selfie.</p><Link href="/account/verify" className="tap inline-flex items-center justify-center rounded-full bg-primary px-6 font-medium text-primary-foreground">Get verified</Link></Card>;
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-5">
        <Card className="space-y-4"><h2 className="font-semibold tracking-tight">Photos of the room</h2><MediaUploader userId={userId} media={photos} onChange={setPhotos} allowVideo={false} maxImages={LIMITS.photos} /></Card>
        <Card className="space-y-4">
          <h2 className="font-semibold tracking-tight">The apartment</h2>
          <LocationPicker mode="zone" value={zoneId} onChange={(id, complete) => { setZoneId(id); setZoneDone(complete); }} />
          <Field label="Street or apartment">{(a) => <Input id={a.id} value={area} maxLength={120} onChange={(e) => setArea(e.target.value)} placeholder="Opposite the Ifite junction" />}</Field>
          <div className="grid gap-3 sm:grid-cols-2"><DatePicker label="Move-in date" value={moveIn} onChange={setMoveIn} min={lagosDay(new Date())} /><Field label="Your roommate's share (₦)" hint="What they pay you towards the rent">{(a) => <Input id={a.id} inputMode="decimal" value={share} onChange={(e) => setShare(e.target.value.replace(/[^\d.]/g, ''))} placeholder="80000" />}</Field></div>
          <Field label="About the house" hint="Water, light, rules, neighbours">{(a) => <Textarea id={a.id} rows={4} maxLength={LIMITS.notes} value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
        </Card>
        <Card className="space-y-4">
          <h2 className="font-semibold tracking-tight">Who and how to reach you</h2>
          <fieldset className="space-y-2"><legend className="text-sm font-semibold">I am</legend><div className="flex gap-2">{(['female', 'male'] as const).map((g) => <Chip key={g} selected={own === g} onClick={() => setOwn(g)}>{GENDER_LABEL[g]}</Chip>)}</div></fieldset>
          <fieldset className="space-y-2"><legend className="text-sm font-semibold">I want to share with</legend><div className="flex flex-wrap gap-2">{(['female', 'male', 'any'] as const).map((g) => <Chip key={g} selected={pref === g} onClick={() => setPref(g)}>{PREFERRED_LABEL[g]}</Chip>)}</div></fieldset>
          <div className="grid gap-3 sm:grid-cols-2"><Field label="Phone number" hint="Only signed-in students can see it">{(a) => <Input id={a.id} type="tel" value={phone} maxLength={20} onChange={(e) => setPhone(e.target.value)} />}</Field><Field label="WhatsApp (optional)">{(a) => <Input id={a.id} type="tel" value={wa} maxLength={20} onChange={(e) => setWa(e.target.value)} />}</Field></div>
        </Card>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
        <Card className="space-y-4">
          <h2 className="font-semibold tracking-tight">Ready to post?</h2>
          <ul className="space-y-2 text-sm">{checks.map((c) => <li key={c.label} className="flex items-start gap-2">{c.ok ? <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /> : <CircleDashed className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}<span className={c.ok ? '' : 'text-muted-foreground'}>{c.label}</span></li>)}</ul>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" /><span>I have already paid for this apartment. I understand an admin may check.</span></label>
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
          <Button size="lg" className="w-full" loading={busy || saving} disabled={!ready2} onClick={() => void submit()}>{initial ? 'Save changes' : 'Post bedspace'}</Button>
        </Card>
      </aside>
    </div>
  );
}
