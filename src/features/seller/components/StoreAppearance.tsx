'use client';

import { ImagePlus, RotateCcw } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Avatar } from '@/components/avatars';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { authApi, useSession, useSupabase } from '@/features/auth';
import { compressImage, cropImage } from '@/lib/image';
import { COVER_SIZE, DEFAULT_COVER } from '../constants';

type Slot = 'logo' | 'cover';

/** Settings card: change the store cover and logo. Each change is saved as soon as the file is uploaded. */
export function StoreAppearance({ username, logoUrl, bannerUrl }: { username: string; logoUrl: string | null; bannerUrl: string | null }) {
  const router = useRouter();
  const supabase = useSupabase();
  const { session } = useSession();
  const [logo, setLogo] = useState(logoUrl);
  const [cover, setCover] = useState(bannerUrl);
  const [busy, setBusy] = useState<Slot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const logoRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  async function save(slot: Slot, body: { logoUrl?: string | null; bannerUrl?: string | null }) {
    if (!session) return;
    await authApi.updateStore(session.access_token, body);
    if (slot === 'logo') setLogo(body.logoUrl ?? null);
    else setCover(body.bannerUrl ?? null);
    router.refresh();
  }

  async function upload(slot: Slot, file: File | undefined) {
    if (!file || !supabase || !session) return;
    setError(null);
    setBusy(slot);
    try {
      const blob = slot === 'cover' ? await cropImage(file, COVER_SIZE) : await compressImage(file, { maxSize: 512 });
      const ext = blob.type === 'image/webp' ? 'webp' : (file.type.split('/')[1] ?? 'jpg');
      const path = `${session.user.id}/${slot}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('business-media').upload(path, blob, { contentType: blob.type, upsert: false });
      if (upErr) throw upErr;
      const url = supabase.storage.from('business-media').getPublicUrl(path).data.publicUrl;
      await save(slot, slot === 'cover' ? { bannerUrl: url } : { logoUrl: url });
    } catch {
      setError(`Could not update your ${slot}. Use a JPG, PNG or WebP under 5 MB.`);
    } finally {
      setBusy(null);
      if (logoRef.current) logoRef.current.value = '';
      if (coverRef.current) coverRef.current.value = '';
    }
  }

  async function reset(slot: Slot) {
    setError(null);
    setBusy(slot);
    try {
      await save(slot, slot === 'cover' ? { bannerUrl: null } : { logoUrl: null });
    } catch {
      setError('Could not reset that image. Try again.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card className="space-y-6 p-4 sm:p-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Store appearance</h2>
        <p className="text-sm text-muted-foreground">How your public store page looks to shoppers.</p>
      </div>

      {error ? <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}

      <section aria-labelledby="cover-title" className="space-y-3">
        <h3 id="cover-title" className="text-sm font-medium">Cover photo</h3>
        <div className="relative aspect-[3/1] overflow-hidden rounded-2xl bg-primary-soft sm:aspect-[4/1]">
          <Image src={cover ?? DEFAULT_COVER} alt="Your store cover" fill sizes="(min-width:1280px) 1200px, 100vw" className="object-cover" />
        </div>
        <input ref={coverRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose cover photo" onChange={(e) => void upload('cover', e.target.files?.[0])} />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" loading={busy === 'cover'} onClick={() => coverRef.current?.click()}>
            <ImagePlus className="size-4" aria-hidden="true" /> {cover ? 'Change cover' : 'Add cover'}
          </Button>
          {cover ? (
            <Button type="button" variant="ghost" size="sm" disabled={busy !== null} onClick={() => void reset('cover')}>
              <RotateCcw className="size-4" aria-hidden="true" /> Use default
            </Button>
          ) : null}
        </div>
        <p className="text-xs text-muted-foreground">
          Best size: {COVER_SIZE.width} × {COVER_SIZE.height} px (wide, 4:1). We crop from the centre, so keep key details away from the edges. JPG, PNG or WebP, up to 5 MB.
        </p>
      </section>

      <section aria-labelledby="logo-title" className="space-y-3">
        <h3 id="logo-title" className="text-sm font-medium">Logo</h3>
        <div className="flex items-center gap-4">
          <Avatar seed={username} kind="seller" src={logo} size={72} />
          <div className="space-y-2">
            <input ref={logoRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose logo" onChange={(e) => void upload('logo', e.target.files?.[0])} />
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" loading={busy === 'logo'} onClick={() => logoRef.current?.click()}>
                <ImagePlus className="size-4" aria-hidden="true" /> {logo ? 'Change logo' : 'Add logo'}
              </Button>
              {logo ? (
                <Button type="button" variant="ghost" size="sm" disabled={busy !== null} onClick={() => void reset('logo')}>
                  <RotateCcw className="size-4" aria-hidden="true" /> Use generated
                </Button>
              ) : null}
            </div>
            <p className="text-xs text-muted-foreground">Square works best (at least 256 × 256 px).</p>
          </div>
        </div>
      </section>
    </Card>
  );
}
