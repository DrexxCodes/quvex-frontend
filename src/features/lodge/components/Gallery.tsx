'use client';

import { BedDouble } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import type { Media } from '../types';

/** One big photo or the short video, with tiles underneath. */
export function Gallery({ media, title }: { media: Media[]; title: string }) {
  const [i, setI] = useState(0);
  const current = media[i];
  if (!current) return <div className="grid aspect-[4/3] place-items-center rounded-card bg-muted text-muted-foreground"><BedDouble className="size-10" aria-hidden="true" /></div>;
  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-muted">
        {current.kind === 'video' ? <video key={current.url} src={current.url} controls playsInline preload="metadata" className="size-full bg-black object-contain" /> : <Image key={current.url} src={current.url} alt={`${title}, photo ${i + 1}`} fill priority sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />}
      </div>
      {media.length > 1 ? (
        <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Photos">
          {media.map((m, k) => (
            <li key={m.id} className="shrink-0">
              <button type="button" onClick={() => setI(k)} aria-label={m.kind === 'video' ? 'Play video' : `Show photo ${k + 1}`} aria-current={k === i} className={cn('relative block size-16 overflow-hidden rounded-xl bg-muted ring-2 ring-offset-2 ring-offset-background transition', k === i ? 'ring-primary' : 'ring-transparent')}>
                {m.kind === 'video' ? <span className="grid size-full place-items-center bg-black text-xs font-medium text-white">Video</span> : <Image src={m.url} alt="" fill sizes="64px" className="object-cover" />}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
