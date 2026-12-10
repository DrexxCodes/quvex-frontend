'use client';

import { Check, CircleDashed } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { LocationPicker } from '@/features/locations';
import { MediaUploader } from '@/features/product/components/MediaUploader';
import { errorText } from '@/features/orders/hooks/use-api';
import { formatNaira, isMoney, koboToNairaText, nairaToKobo } from '@/lib/format';
import { AMENITY_SUGGESTIONS, LIMITS, ROOM_LABEL, ROOM_TYPES, STATUS_LABEL, STATUS_TONE } from '../constants';
import { publishIssues } from '../readiness';
import type { LodgeInput, RoomType, SellerLodge } from '../types';

const money = (k: number) => (k ? koboToNairaText(k) : '');

/**
 * Create or edit a lodge. Everything may be left blank to save a draft. The checklist on the side is the same rule the server applies on Publish.
 * The three price parts are itemised so the student sees exactly what they pay for.
 */
export function LodgeForm({ initial, userId, onSave, onPublish, saving }: { initial: SellerLodge | null; userId: string | null; onSave: (i: LodgeInput) => Promise<void>; onPublish?: (i: LodgeInput) => Promise<void>; saving?: boolean }) {
  const [title, setTitle] = useState(initial?.title === 'Untitled lodge' ? '' : (initial?.title ?? ''));
  const [description, setDescription] = useState(initial?.description ?? '');
  const [roomType, setRoomType] = useState<RoomType | null>(initial?.roomType ?? null);
  const [rent, setRent] = useState(money(initial?.annualRentKobo ?? 0));
  const [caution, setCaution] = useState(money(initial?.cautionFeeKobo ?? 0));
  const [agency, setAgency] = useState(money(initial?.agencyFeeKobo ?? 0));
  const [zoneId, setZoneId] = useState(initial?.zoneId ?? '');
  const [zoneDone, setZoneDone] = useState(Boolean(initial?.zoneId));
  const [manual, setManual] = useState(Boolean(initial && !initial.zoneId && initial.state));
  const [state, setState] = useState(initial?.state ?? '');
  const [institution, setInstitution] = useState(initial?.institution ?? '');
  const [campus, setCampus] = useState(initial?.campus ?? '');
  const [zone, setZone] = useState(initial?.zone ?? '');
  const [address, setAddress] = useState(initial?.address ?? '');
  const [amenities, setAmenities] = useState<string[]>(initial?.amenities ?? []);
  const [custom, setCustom] = useState('');
  const [media, setMedia] = useState<Array<{ kind: 'image' | 'video'; url: string }>>((initial?.media ?? []).map((m) => ({ kind: m.kind, url: m.url })));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'save' | 'publish' | null>(null);

  const kobo = { rent: nairaToKobo(rent) ?? 0, caution: nairaToKobo(caution) ?? 0, agency: nairaToKobo(agency) ?? 0 };
  const total = kobo.rent + kobo.caution + kobo.agency;
  const input = (): LodgeInput => ({
    title: title.trim(), description: description.trim(), roomType, annualRentKobo: kobo.rent, cautionFeeKobo: kobo.caution, agencyFeeKobo: kobo.agency,
    state: state.trim() || null, institution: institution.trim() || null, campus: campus.trim() || null, zone: zone.trim() || null, address: address.trim() || null, amenities, media,
    zoneId: zoneDone && zoneId ? zoneId : null,
  });
  const issues = useMemo(
    () => publishIssues({ title, description, annualRentKobo: kobo.rent, cautionFeeKobo: kobo.caution, agencyFeeKobo: kobo.agency, state: zoneDone ? 'x' : state || null, zone: zoneDone ? 'x' : zone || null, imageCount: media.filter((m) => m.kind === 'image').length }),
    [title, description, kobo.rent, kobo.caution, kobo.agency, state, zone, zoneDone, media],
  );
  const moneyOk = isMoney(rent) && isMoney(caution) && isMoney(agency);
  const live = initial && ['pending_review', 'active', 'paused', 'rented', 'expired'].includes(initial.status);

  async function run(kind: 'save' | 'publish') {
    if (!moneyOk) return setError('Check the amounts: use numbers like 150000 or 150000.50.');
    setError(null);
    setBusy(kind);
    try {
      await (kind === 'publish' && onPublish ? onPublish(input()) : onSave(input()));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }
  const toggle = (a: string) => setAmenities((l) => (l.includes(a) ? l.filter((x) => x !== a) : l.length < LIMITS.amenities ? [...l, a] : l));
  const num = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => set(e.target.value.replace(/[^\d.]/g, ''));

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-5">
        <Card className="space-y-4">
          <h2 className="font-semibold tracking-tight">Photos and video</h2>
          <MediaUploader userId={userId} media={media} onChange={setMedia} maxVideoSeconds={LIMITS.videoSeconds} />
        </Card>

        <Card className="space-y-4">
          <h2 className="font-semibold tracking-tight">About the lodge</h2>
          <Field label="Name">{(a) => <Input id={a.id} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Self-contain with water and light, Ifite" />}</Field>
          <Field label="Description" hint="Condition, neighbours, distance to campus, rules">{(a) => <Textarea id={a.id} rows={5} value={description} maxLength={LIMITS.description} onChange={(e) => setDescription(e.target.value)} />}</Field>
          <fieldset className="space-y-2"><legend className="mb-1 text-sm font-semibold">Room type</legend><div className="flex flex-wrap gap-2">{ROOM_TYPES.map((t) => <Chip key={t} selected={roomType === t} onClick={() => setRoomType(roomType === t ? null : t)}>{ROOM_LABEL[t]}</Chip>)}</div></fieldset>
        </Card>

        <Card className="space-y-4">
          <div><h2 className="font-semibold tracking-tight">Price</h2><p className="text-sm text-muted-foreground">Students see each part, so there are no surprises.</p></div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Annual rent (₦)">{(a) => <Input id={a.id} inputMode="decimal" value={rent} onChange={num(setRent)} placeholder="150000" />}</Field>
            <Field label="Caution fee (₦)" hint="Optional">{(a) => <Input id={a.id} inputMode="decimal" value={caution} onChange={num(setCaution)} placeholder="0" />}</Field>
            <Field label="Agency / legal fee (₦)" hint="Optional">{(a) => <Input id={a.id} inputMode="decimal" value={agency} onChange={num(setAgency)} placeholder="0" />}</Field>
          </div>
          <p className="flex justify-between rounded-card bg-soft px-4 py-3 text-sm font-semibold"><span>Total the student pays</span><span className="tabular-nums">{formatNaira(total)}</span></p>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-semibold tracking-tight">Where is it?</h2>
          <LocationPicker mode="zone" value={zoneId} onChange={(id, complete) => { setZoneId(id); setZoneDone(complete); }} />
          {!zoneDone ? (
            manual ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="State">{(a) => <Input id={a.id} value={state} onChange={(e) => setState(e.target.value)} placeholder="Anambra" />}</Field>
                <Field label="Lodge zone or area">{(a) => <Input id={a.id} value={zone} onChange={(e) => setZone(e.target.value)} placeholder="Ifite" />}</Field>
                <Field label="Institution" hint="Optional">{(a) => <Input id={a.id} value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="UNIZIK" />}</Field>
                <Field label="Campus" hint="Optional">{(a) => <Input id={a.id} value={campus} onChange={(e) => setCampus(e.target.value)} placeholder="Awka campus" />}</Field>
              </div>
            ) : <button type="button" className="tap text-sm font-medium text-primary" onClick={() => setManual(true)}>My area is not in the list</button>
          ) : null}
          <Field label="Address or landmark" hint="Shown to students on the listing">{(a) => <Input id={a.id} value={address} maxLength={200} onChange={(e) => setAddress(e.target.value)} />}</Field>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-semibold tracking-tight">What is included</h2>
          <div className="flex flex-wrap gap-2">{[...new Set([...AMENITY_SUGGESTIONS, ...amenities])].map((a) => <Chip key={a} selected={amenities.includes(a)} onClick={() => toggle(a)}>{a}</Chip>)}</div>
          <div className="flex gap-2"><Input aria-label="Add your own" value={custom} maxLength={40} onChange={(e) => setCustom(e.target.value)} placeholder="Add your own" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (custom.trim()) { toggle(custom.trim()); setCustom(''); } } }} /><Button variant="outline" onClick={() => { if (custom.trim()) { toggle(custom.trim()); setCustom(''); } }}>Add</Button></div>
        </Card>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
        <Card className="space-y-4">
          <div className="flex items-center justify-between"><h2 className="font-semibold tracking-tight">Ready to publish?</h2>{initial ? <Badge tone={STATUS_TONE[initial.status]}>{STATUS_LABEL[initial.status]}</Badge> : <Badge>New</Badge>}</div>
          <ul className="space-y-2 text-sm">
            {['title', 'description', 'rent', 'location', 'media'].map((f) => {
              const issue = issues.find((i) => i.field === f || (f === 'rent' && i.field === 'total'));
              return <li key={f} className="flex items-start gap-2">{issue ? <CircleDashed className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />}<span className={issue ? 'text-muted-foreground' : ''}>{issue ? issue.message : ({ title: 'Name', description: 'Description', rent: 'Price', location: 'Location', media: 'Photos' } as Record<string, string>)[f]}</span></li>;
            })}
          </ul>
          {initial?.status === 'rejected' && initial.rejectionReason ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">Rejected: {initial.rejectionReason}</p> : null}
          {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
          <div className="space-y-2">
            <Button size="lg" className="w-full" loading={busy === 'save' || saving} disabled={busy === 'publish' || (Boolean(live) && issues.length > 0)} onClick={() => void run('save')}>{live ? 'Save changes' : 'Save draft'}</Button>
            {onPublish && !live ? <Button size="lg" variant="outline" className="w-full" loading={busy === 'publish'} disabled={issues.length > 0 || busy === 'save'} onClick={() => void run('publish')}>Save and publish</Button> : null}
          </div>
          {live && issues.length ? <p className="text-xs text-muted-foreground">This lodge is live, so it must stay complete.</p> : null}
        </Card>
      </aside>
    </div>
  );
}
