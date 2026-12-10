'use client';

import { BadgeCheck, Clock, ImagePlus, ShieldCheck, Trash2, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Field, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { useSupabase } from '@/features/auth/hooks/use-session';
import { LocationPicker } from '@/features/locations/components/LocationPicker';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { formatDate } from '@/lib/format';
import { compressImage } from '@/lib/image';
import { verificationApi } from '../api';
import { DETAILS_COPY, ID_LABEL, ID_TYPES, KIND_PITCH, KIND_TITLE, KYC_BUCKET, privacyPoints } from '../constants';
import type { IdType, MyVerification } from '../types';
import { SelfieCamera } from './SelfieCamera';

/** Get verified (everyone: Verified Student; a seller: their store's badge), see the decision, delete the photos, switch to Alumni. */
export function VerificationScreen({ audience }: { audience: 'user' | 'seller' }) {
  const { run, signedIn, ready, userId } = useAuthedApi();
  const [me, setMe] = useState<MyVerification | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [alumni, setAlumni] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => run((t) => verificationApi.me(t)).then((m) => { setMe(m); setError(null); }).catch((e) => setError(errorText(e))), [run]);
  useEffect(() => { if (ready && signedIn) void load(); }, [ready, signedIn, load]);

  async function deleteDocs() {
    setBusy(true);
    try {
      const r = await run((t) => verificationApi.deleteDocs(t));
      setNotice(r.deleted ? 'Your ID photos were deleted. Only the decision and your badge are kept.' : 'There were no photos to delete.');
      setConfirmDelete(false);
      await load();
    } catch (e) { setError(errorText(e)); setConfirmDelete(false); } finally { setBusy(false); }
  }

  if (!me) return error ? <p role="alert" className="mx-auto max-w-xl rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : <div className="mx-auto max-w-2xl space-y-4" aria-busy="true"><Skeleton className="h-32 rounded-card" /><Skeleton className="h-64 rounded-card" /></div>;

  const kind = me.eligibleKind;
  const l = me.latest;
  const storeWaiting = me.business?.status === 'pending' && me.requireKyc;
  const active = me.business ? me.business.badge : me.badge;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div><h1 className="text-2xl font-bold tracking-tight">{audience === 'seller' ? 'Verify your store' : 'Get verified'}</h1><p className="text-sm text-muted-foreground">{KIND_PITCH[kind]}</p></div>
      {notice ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{notice}</p> : null}
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}

      {storeWaiting && l?.status !== 'pending' ? (
        <Card className="flex gap-3 bg-warning-soft"><Clock className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" /><p className="text-sm"><strong>Your store is waiting for verification.</strong> You can save drafts now. Once an admin approves your ID you can publish products and lodges.</p></Card>
      ) : null}

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1"><p className="text-sm text-muted-foreground">Your badge</p>{active ? <VerifiedBadge kind={active} className="text-sm" /> : <p className="font-medium">Not verified yet</p>}</div>
          {me.badgeAt && active ? <p className="text-xs text-muted-foreground">Since {formatDate(me.badgeAt)}</p> : null}
        </div>

        {l?.status === 'pending' ? (
          <div className="flex gap-3 rounded-card bg-info-soft p-4 text-sm text-info"><Clock className="mt-0.5 size-5 shrink-0" aria-hidden="true" /><p><strong>In review.</strong> You sent your documents on {formatDate(l.createdAt)}. An admin will check them, usually within a day or two.</p></div>
        ) : l?.status === 'rejected' && me.canApply ? (
          <div role="alert" className="flex gap-3 rounded-card bg-danger-soft p-4 text-sm text-danger"><XCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" /><p><strong>Not approved.</strong> {l.rejectionReason}. You can fix this and send your documents again.</p></div>
        ) : null}

        {me.canApply && !form ? <Button size="lg" onClick={() => setForm(true)}><ShieldCheck className="size-5" aria-hidden="true" />{l?.status === 'rejected' ? 'Try again' : `Apply for ${KIND_TITLE[kind]}`}</Button> : null}
        {!me.canApply && !active && l?.status !== 'pending' ? <p className="text-sm text-muted-foreground">Nothing to do here right now.</p> : null}
      </Card>

      {form && me.canApply ? <ApplyForm me={me} userId={userId} onDone={() => { setForm(false); setNotice('Sent. An admin will review your documents.'); void load(); }} onCancel={() => setForm(false)} /> : null}

      {(me.canDeleteDocs || me.canUpgradeAlumni) ? (
        <Card className="space-y-4">
          {me.canDeleteDocs ? (
            <div className="space-y-2"><h2 className="font-semibold tracking-tight">Your documents</h2><p className="text-sm text-muted-foreground">Your ID photo and selfie are stored privately and deleted automatically {me.purgeDays} days after the decision. You can delete them now.</p><Button variant="outline" onClick={() => setConfirmDelete(true)}><Trash2 className="size-4" aria-hidden="true" />Delete my ID photos</Button></div>
          ) : null}
          {me.canUpgradeAlumni ? (
            <div className="space-y-2 border-t border-border pt-4 first:border-0 first:pt-0"><h2 className="font-semibold tracking-tight">Graduated or on NYSC?</h2><p className="text-sm text-muted-foreground">Switch to the Alumni / NYSC badge and move your location to your NYSC state or a city hub. You keep your reviews.</p><Button variant="outline" onClick={() => setAlumni(true)}>Switch to Alumni / NYSC</Button></div>
          ) : null}
        </Card>
      ) : null}

      <Sheet open={confirmDelete} onOpenChange={(o) => !o && !busy && setConfirmDelete(false)} title="Delete your ID photos?" description="This cannot be undone."
        footer={<div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setConfirmDelete(false)}>Keep them</Button><Button variant="danger" className="flex-1" loading={busy} onClick={() => void deleteDocs()}>Delete now</Button></div>}>
        <p className="text-sm text-muted-foreground">Your badge stays. If you ever need to be checked again, you will upload new photos.</p>
      </Sheet>
      <AlumniSheet open={alumni} onClose={() => setAlumni(false)} onDone={(m) => { setMe(m); setAlumni(false); setNotice('You are now Alumni / NYSC. Your location was updated.'); }} />
    </div>
  );
}

function ApplyForm({ me, userId, onDone, onCancel }: { me: MyVerification; userId: string | null; onDone: () => void; onCancel: () => void }) {
  const supabase = useSupabase();
  const { run } = useAuthedApi();
  const kind = me.eligibleKind;
  const [idType, setIdType] = useState<IdType>(ID_TYPES[kind][0]!);
  const [idFile, setIdFile] = useState<File | null>(null);
  const [extra, setExtra] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<Blob | null>(null);
  const [details, setDetails] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const copy = kind === 'student' ? null : DETAILS_COPY[kind];
  const detailsOk = kind === 'student' || (kind === 'lodge_agent' ? details.trim().length >= 5 : details.trim().length >= 5 || Boolean(extra));
  const ready = Boolean(idFile && selfie && agree && detailsOk && supabase && userId);

  async function upload(blob: Blob, ext: string): Promise<string> {
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const { error: e } = await supabase!.storage.from(KYC_BUCKET).upload(path, blob, { contentType: blob.type || 'image/jpeg' });
    if (e) throw new Error('Could not upload a photo. Check your connection and try again.');
    return path;
  }
  const extOf = (b: Blob) => (b.type === 'image/webp' ? 'webp' : b.type === 'image/png' ? 'png' : 'jpg');

  async function submit() {
    if (!ready || !idFile || !selfie) return;
    setError(null);
    setBusy(true);
    try {
      const idBlob = await compressImage(idFile);
      const idPath = await upload(idBlob, extOf(idBlob));
      const selfiePath = await upload(selfie, 'jpg');
      let extraPath: string | null = null;
      if (extra) { const eb = await compressImage(extra); extraPath = await upload(eb, extOf(eb)); }
      await run((t) => verificationApi.submit(t, { kind, idType, idPath, selfiePath, extraPath, details: details.trim() || null, consent: true }));
      onDone();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="space-y-6">
      <h2 className="text-lg font-semibold tracking-tight">{KIND_TITLE[kind]}</h2>

      <fieldset className="space-y-3"><legend className="text-sm font-semibold">1. Which ID will you use?</legend><div className="flex flex-wrap gap-2">{ID_TYPES[kind].map((t) => <Chip key={t} selected={idType === t} onClick={() => setIdType(t)}>{ID_LABEL[t]}</Chip>)}</div></fieldset>

      <div className="space-y-2"><p className="text-sm font-semibold">2. Photo of the ID</p><PhotoInput file={idFile} onChange={setIdFile} label="Add ID photo" /><p className="text-xs text-muted-foreground">Clear, all four corners visible, nothing covered.</p></div>

      <div className="space-y-2"><p className="text-sm font-semibold">3. Live selfie holding the ID</p><SelfieCamera captured={selfie} onCapture={setSelfie} /></div>

      {copy ? (
        <div className="space-y-4">
          <Field label={`4. ${copy.label}`} hint={copy.hint}>{(a) => <Textarea id={a.id} rows={3} maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} placeholder={copy.placeholder} />}</Field>
          {kind === 'merchant' ? <div className="space-y-2"><p className="text-sm font-semibold">CAC certificate <span className="font-normal text-muted-foreground">(optional)</span></p><PhotoInput file={extra} onChange={setExtra} label="Add certificate photo" /></div> : null}
        </div>
      ) : null}

      <div className="space-y-3 rounded-card bg-soft p-4">
        <p className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="size-4 text-primary" aria-hidden="true" />How we handle your documents</p>
        <ul className="space-y-1.5 text-sm text-muted-foreground">{privacyPoints(me.purgeDays).map((p) => <li key={p}>• {p}</li>)}</ul>
        <label className="flex items-start gap-3 pt-1 text-sm"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" /><span>I understand and agree to Quvex checking these documents.</span></label>
      </div>

      {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
      <div className="flex gap-3"><Button variant="outline" onClick={onCancel} disabled={busy}>Cancel</Button><Button size="lg" className="flex-1" loading={busy} disabled={!ready} onClick={() => void submit()}><BadgeCheck className="size-5" aria-hidden="true" />Send for review</Button></div>
    </Card>
  );
}

function PhotoInput({ file, onChange, label }: { file: File | null; onChange: (f: File | null) => void; label: string }) {
  return (
    <label className="tap flex cursor-pointer items-center gap-3 rounded-card border-2 border-dashed border-border p-4 text-sm text-muted-foreground hover:bg-muted">
      <ImagePlus className="size-5 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{file ? file.name : label}</span>
      {file ? <span className="font-medium text-success">Added</span> : null}
      <input type="file" accept="image/*" className="sr-only" onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
    </label>
  );
}

function AlumniSheet({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: (m: MyVerification) => void }) {
  const { run } = useAuthedApi();
  const [loc, setLoc] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function go() {
    if (!loc) return setError('Pick where you are now.');
    setBusy(true); setError(null);
    try { onDone(await run((t) => verificationApi.alumni(t, loc))); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  return (
    <Sheet open={open} onOpenChange={(o) => !o && !busy && onClose()} title="Switch to Alumni / NYSC" description="Choose your NYSC state or the city you are based in."
      footer={<Button size="lg" className="w-full" loading={busy} onClick={() => void go()}>Switch badge</Button>}>
      <div className="space-y-4"><LocationPicker mode="home" value={loc} onChange={(id) => setLoc(id)} />{error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}</div>
    </Sheet>
  );
}
