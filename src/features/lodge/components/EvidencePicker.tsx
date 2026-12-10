'use client';

import { ImagePlus, X } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { useSupabase } from '@/features/auth/hooks/use-session';
import { compressImage } from '@/lib/image';
import { EVIDENCE_BUCKET, LIMITS } from '../constants';

/** Up to 4 photos for a dispute, shrunk in the browser and uploaded to the person's own folder of the evidence bucket. */
export function EvidencePicker({ userId, photos, onChange }: { userId: string | null; photos: string[]; onChange: (p: string[]) => void }) {
  const supabase = useSupabase();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const can = Boolean(supabase && userId);

  async function add(files: FileList | null) {
    if (!files || !supabase || !userId) return;
    setError(null);
    setBusy(true);
    try {
      const next = [...photos];
      for (const f of Array.from(files)) {
        if (next.length >= LIMITS.evidencePhotos) break;
        if (!f.type.startsWith('image/')) { setError('Only photos can be attached.'); continue; }
        const blob = await compressImage(f);
        const path = `${userId}/${crypto.randomUUID()}.${blob.type === 'image/webp' ? 'webp' : (f.type.split('/')[1] ?? 'jpg')}`;
        const { error: e } = await supabase.storage.from(EVIDENCE_BUCKET).upload(path, blob, { contentType: blob.type });
        if (e) throw e;
        next.push(supabase.storage.from(EVIDENCE_BUCKET).getPublicUrl(path).data.publicUrl);
      }
      onChange(next);
    } catch {
      setError('Could not upload the photo. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!can) return null;
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">Photos <span className="font-normal text-muted-foreground">(optional, up to {LIMITS.evidencePhotos})</span></p>
      <div className="flex flex-wrap gap-2">
        {photos.map((u) => (
          <span key={u} className="relative size-20 overflow-hidden rounded-xl bg-muted">
            <Image src={u} alt="Evidence photo" fill sizes="80px" className="object-cover" />
            <button type="button" aria-label="Remove photo" onClick={() => onChange(photos.filter((x) => x !== u))} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white"><X className="size-3.5" aria-hidden="true" /></button>
          </span>
        ))}
        {photos.length < LIMITS.evidencePhotos ? (
          <label className="tap grid size-20 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-border text-muted-foreground hover:bg-muted">
            <ImagePlus className="size-5" aria-hidden="true" /><span className="sr-only">Add photo</span>
            <input type="file" accept="image/*" multiple className="sr-only" disabled={busy} onChange={(e) => { void add(e.target.files); e.target.value = ''; }} />
          </label>
        ) : null}
      </div>
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
