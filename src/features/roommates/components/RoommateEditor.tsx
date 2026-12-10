'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { roommatesApi } from '../api';
import type { MyPost, PostInput } from '../types';
import { RoommateForm } from './RoommateForm';

/** New post (id null) or an edit of one of mine. After saving, a live post opens; one waiting for review goes to My posts. */
export function RoommateEditor({ id }: { id: string | null }) {
  const router = useRouter();
  const { run, ready, signedIn } = useAuthedApi();
  const [post, setPost] = useState<MyPost | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !ready || !signedIn) return;
    run((t) => roommatesApi.mine(t)).then((l) => { const p = l.find((x) => x.id === id); if (p) setPost(p); else setError('Post not found.'); }).catch((e) => setError(errorText(e)));
  }, [id, ready, signedIn, run]);

  async function save(input: PostInput) {
    const saved = id ? await run((t) => roommatesApi.save(t, id, input)) : await run((t) => roommatesApi.create(t, input));
    router.push(saved.status === 'active' ? `/lodges/roommates/${saved.ref}` : '/account/roommates');
  }

  if (error) return <p role="alert" className="mx-auto max-w-xl rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p>;
  if (id && !post) return <div className="mx-auto max-w-3xl space-y-4" aria-busy="true"><Skeleton className="h-24 rounded-card" /><Skeleton className="h-96 rounded-card" /></div>;
  return (
    <div className="space-y-5">
      <div className="mx-auto max-w-5xl space-y-2"><Link href={id ? '/account/roommates' : '/lodges/roommates'} className="tap inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden="true" />Back</Link><h1 className="text-2xl font-bold tracking-tight">{id ? 'Edit your post' : 'Post a bedspace'}</h1></div>
      <RoommateForm key={post?.ref ?? 'new'} initial={post} onSave={save} />
    </div>
  );
}
