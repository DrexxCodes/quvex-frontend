'use client';

import { ImagePlus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useSupabase } from '@/features/auth';
import { compressImage } from '@/lib/image';

const BUCKET = 'catalog-media';

/** Compresses in the browser, uploads to the admin-only bucket, and hands back the public URL. */
export function CategoryImageUpload({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const supabase = useSupabase();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file || !supabase) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await compressImage(file, { maxSize: 800 });
      const ext = blob.type === 'image/webp' ? 'webp' : (file.type.split('/')[1] ?? 'jpg');
      const path = `categories/${crypto.randomUUID()}.${ext}`;
      const { error: up } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, upsert: false });
      if (up) throw up;
      onChange(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
    } catch {
      setError('Could not upload that image. Use a JPG, PNG or WebP under 3 MB.');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-muted text-muted-foreground">
          {value ? <Image src={value} alt="Category image preview" fill sizes="64px" className="object-cover" /> : <ImagePlus className="size-6" aria-hidden="true" />}
        </span>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" loading={busy} onClick={() => input.current?.click()}>
            {value ? 'Replace image' : 'Upload image'}
          </Button>
          {value ? (
            <Button variant="ghost" size="sm" onClick={() => onChange('')} disabled={busy}>
              <Trash2 className="size-4" aria-hidden="true" />
              Remove
            </Button>
          ) : null}
        </div>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" tabIndex={-1} aria-label="Category image file" onChange={(e) => void pick(e.target.files?.[0])} />
      </div>
      <p className="text-xs text-muted-foreground">Optional. When set it replaces the icon on category tiles.</p>
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
