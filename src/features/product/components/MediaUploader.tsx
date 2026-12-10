'use client';

import { ArrowLeft, ArrowRight, Film, ImagePlus, Star, X } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { useSupabase } from '@/features/auth';
import { cn } from '@/lib/cn';
import { compressImage } from '@/lib/image';
import { LIMITS, MEDIA_BUCKET } from '../constants';
import type { MediaKind } from '../types';

type Item = { kind: MediaKind; url: string };

function videoSeconds(file: File): Promise<number> {
  return new Promise((resolve) => {
    const v = document.createElement('video');
    const url = URL.createObjectURL(file);
    v.preload = 'metadata';
    v.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(v.duration);
    };
    v.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(0);
    };
    v.src = url;
  });
}

/** SalesSync "Upload Img" card: a big cover, small tiles, a dashed add tile. Images are compressed to WebP in the browser, then uploaded straight to the seller's own folder. */
export function MediaUploader({ userId, media, onChange, disabled, maxVideoSeconds = LIMITS.videoSeconds, maxImages = LIMITS.images, allowVideo = true }: { userId: string | null; media: Item[]; onChange: (m: Item[]) => void; disabled?: boolean; maxVideoSeconds?: number; maxImages?: number; allowVideo?: boolean }) {
  const supabase = useSupabase();
  const imageInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const images = media.filter((m) => m.kind === 'image');
  const video = media.find((m) => m.kind === 'video');
  const canUpload = Boolean(supabase && userId) && !disabled;

  async function upload(blob: Blob, ext: string): Promise<string> {
    if (!supabase || !userId) throw new Error('Sign in again to upload');
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const { error: e } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: blob.type, upsert: false });
    if (e) throw e;
    return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
  }

  async function addImages(files: FileList | null) {
    const list = Array.from(files ?? []);
    if (imageInput.current) imageInput.current.value = '';
    if (!list.length) return;
    const room = maxImages - images.length;
    if (room <= 0) return setError(`You can add up to ${maxImages} photos.`);
    setError(null);
    const picked = list.slice(0, room);
    if (list.length > room) setError(`Only ${room} more photo${room === 1 ? '' : 's'} fit, the rest were skipped.`);
    setBusy((n) => n + picked.length);
    const added: Item[] = [];
    for (const file of picked) {
      try {
        if (!file.type.startsWith('image/') || file.size > 25 * 1024 * 1024) throw new Error('bad file');
        const blob = await compressImage(file);
        if (blob.size > LIMITS.imageBytes) throw new Error('too big');
        added.push({ kind: 'image', url: await upload(blob, blob.type === 'image/webp' ? 'webp' : (file.type.split('/')[1] ?? 'jpg')) });
      } catch {
        setError(`"${file.name}" could not be added. Use a JPG, PNG or WebP photo.`);
      } finally {
        setBusy((n) => n - 1);
      }
    }
    if (added.length) onChange([...images, ...added, ...(video ? [video] : [])]);
  }

  async function addVideo(file: File | undefined) {
    if (videoInput.current) videoInput.current.value = '';
    if (!file) return;
    setError(null);
    if (!['video/mp4', 'video/webm'].includes(file.type)) return setError('Use an MP4 or WebM video.');
    if (file.size > LIMITS.videoBytes) return setError('The video must be under 25 MB.');
    if ((await videoSeconds(file)) > maxVideoSeconds) return setError(`Keep the video under ${maxVideoSeconds} seconds.`);
    setBusy((n) => n + 1);
    try {
      const url = await upload(file, file.type === 'video/webm' ? 'webm' : 'mp4');
      onChange([...images, { kind: 'video', url }]);
    } catch {
      setError('Could not upload the video. Try again.');
    } finally {
      setBusy((n) => n - 1);
    }
  }

  const rebuild = (imgs: Item[]) => onChange([...imgs, ...(video ? [video] : [])]);
  const move = (i: number, to: number) => {
    const next = [...images];
    const [it] = next.splice(i, 1);
    next.splice(to, 0, it!);
    rebuild(next);
  };

  const cover = images[0];
  const rest = images.slice(1);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-muted">
        {cover ? (
          <>
            <Image src={cover.url} alt="Cover photo" fill sizes="(min-width:1024px) 360px, 100vw" className="object-cover" />
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
              <Star className="size-3" aria-hidden="true" /> Cover
            </span>
            {!disabled ? (
              <button type="button" aria-label="Remove cover photo" onClick={() => rebuild(images.slice(1))} className="tap absolute right-2 top-2 grid place-items-center rounded-full bg-black/60 text-white">
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </>
        ) : (
          <button type="button" disabled={!canUpload} onClick={() => imageInput.current?.click()} className="absolute inset-0 grid place-items-center text-center text-muted-foreground disabled:opacity-60">
            <span className="space-y-2">
              <ImagePlus className="mx-auto size-8" aria-hidden="true" />
              <span className="block text-sm font-medium text-foreground">Add your first photo</span>
              <span className="block text-xs">It becomes the cover shoppers see</span>
            </span>
          </button>
        )}
        {busy > 0 && !cover ? <span className="absolute inset-0 grid place-items-center bg-card/70 text-sm">Uploading…</span> : null}
      </div>

      <ul className="grid grid-cols-4 gap-2">
        {rest.map((m, i) => (
          <li key={m.url} className="group relative aspect-square overflow-hidden rounded-xl bg-muted">
            <Image src={m.url} alt={`Photo ${i + 2}`} fill sizes="90px" className="object-cover" />
            {!disabled ? (
              <span className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 px-0.5 py-0.5 text-white">
                <button type="button" aria-label={`Move photo ${i + 2} earlier`} onClick={() => move(i + 1, i)} className="grid size-6 place-items-center">
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                </button>
                <button type="button" aria-label={`Make photo ${i + 2} the cover`} onClick={() => move(i + 1, 0)} className="grid size-6 place-items-center">
                  <Star className="size-3.5" aria-hidden="true" />
                </button>
                <button type="button" aria-label={`Move photo ${i + 2} later`} disabled={i + 2 >= images.length} onClick={() => move(i + 1, i + 2)} className="grid size-6 place-items-center disabled:opacity-30">
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </button>
              </span>
            ) : null}
            {!disabled ? (
              <button type="button" aria-label={`Remove photo ${i + 2}`} onClick={() => rebuild(images.filter((x) => x.url !== m.url))} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white">
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </li>
        ))}
        {Array.from({ length: busy }).map((_, i) => (
          <li key={`busy${i}`} className="aspect-square animate-pulse rounded-xl bg-muted" aria-hidden="true" />
        ))}
        {images.length < maxImages ? (
          <li>
            <button
              type="button"
              disabled={!canUpload}
              onClick={() => imageInput.current?.click()}
              aria-label="Add photos"
              className={cn('grid aspect-square w-full place-items-center rounded-xl border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50')}
            >
              <ImagePlus className="size-5" aria-hidden="true" />
            </button>
          </li>
        ) : null}
      </ul>

      {allowVideo ? <div className="flex items-center justify-between gap-3 rounded-xl bg-muted px-3 py-2 text-sm">
        {video ? (
          <>
            <span className="inline-flex items-center gap-2">
              <Film className="size-4" aria-hidden="true" /> Video added
            </span>
            {!disabled ? (
              <button type="button" onClick={() => onChange(images)} className="tap text-danger">
                Remove
              </button>
            ) : null}
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-2 text-muted-foreground">
              <Film className="size-4" aria-hidden="true" /> Optional video, up to {maxVideoSeconds} s
            </span>
            <button type="button" disabled={!canUpload} onClick={() => videoInput.current?.click()} className="tap font-medium text-primary disabled:opacity-50">
              Add
            </button>
          </>
        )}
      </div> : null}

      <p className="text-xs text-muted-foreground">
        {images.length} of {maxImages} photos. Photos are shrunk automatically before upload.
      </p>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <input ref={imageInput} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" tabIndex={-1} aria-label="Photo files" onChange={(e) => void addImages(e.target.files)} />
      <input ref={videoInput} type="file" accept="video/mp4,video/webm" className="sr-only" tabIndex={-1} aria-label="Video file" onChange={(e) => void addVideo(e.target.files?.[0])} />
    </div>
  );
}
