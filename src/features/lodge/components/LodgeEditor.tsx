'use client';

import { ArrowLeft, Archive, CalendarPlus, EyeOff, HandCoins, Rocket, RotateCcw, Trash2, Undo2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { formatDate } from '@/lib/format';
import { lodgeApi } from '../api';
import type { LodgeAction, LodgeInput, SellerLodge } from '../types';
import { LodgeForm } from './LodgeForm';

const ACTIONS: Array<{ action: LodgeAction; label: string; icon: typeof Rocket; from: string[]; hint?: string }> = [
  { action: 'publish', label: 'Publish', icon: Rocket, from: ['draft', 'rejected', 'paused'] },
  { action: 'renew', label: 'Renew listing (free)', icon: CalendarPlus, from: ['expired', 'active'] },
  { action: 'pause', label: 'Pause', icon: EyeOff, from: ['active'] },
  { action: 'mark_rented', label: 'Mark as rented', icon: HandCoins, from: ['active', 'paused'] },
  { action: 'relist', label: 'List again', icon: Undo2, from: ['rented'] },
  { action: 'archive', label: 'Archive', icon: Archive, from: ['draft', 'pending_review', 'active', 'rejected', 'paused', 'rented', 'expired'] },
  { action: 'restore', label: 'Restore as draft', icon: RotateCcw, from: ['archived'] },
];

/** New lodge (no id) or an existing one. Save draft, Save and publish, and every status action live here. */
export function LodgeEditor({ id }: { id: string | null }) {
  const router = useRouter();
  const { run, ready, signedIn, userId } = useAuthedApi();
  const [lodge, setLodge] = useState<SellerLodge | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<LodgeAction | 'delete' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(() => (id ? run((t) => lodgeApi.get(t, id)).then(setLodge).catch((e) => setError(errorText(e))) : Promise.resolve()), [id, run]);
  useEffect(() => { if (ready && signedIn) void load(); }, [ready, signedIn, load]);

  async function save(input: LodgeInput) {
    if (!id) {
      const created = await run((t) => lodgeApi.create(t, input));
      router.replace(`/dashboard/lodges/${created.id}`);
      return;
    }
    setLodge(await run((t) => lodgeApi.save(t, id, input)));
    setNotice('Saved.');
  }
  async function saveAndPublish(input: LodgeInput) {
    const saved = id ? await run((t) => lodgeApi.save(t, id, input)) : await run((t) => lodgeApi.create(t, input));
    const after = await run((t) => lodgeApi.setStatus(t, saved.id, 'publish'));
    if (!id) router.replace(`/dashboard/lodges/${saved.id}`);
    setLodge(after);
    setNotice(after.status === 'pending_review' ? 'Submitted. An admin will review it before it goes live.' : 'Your lodge is live.');
  }
  async function act(action: LodgeAction) {
    if (!id) return;
    setBusy(action); setError(null); setNotice(null);
    try {
      const after = await run((t) => lodgeApi.setStatus(t, id, action));
      setLodge(after);
      setNotice({ publish: after.status === 'pending_review' ? 'Submitted for review.' : 'Your lodge is live.', renew: 'Renewed. It is listed for a new period.', pause: 'Paused. Students cannot see it.', mark_rented: 'Marked as rented.', relist: 'Listed again.', archive: 'Archived.', restore: 'Restored as a draft.' }[action]);
    } catch (e) { setError(errorText(e)); } finally { setBusy(null); }
  }
  async function remove() {
    if (!id) return;
    setBusy('delete');
    try { await run((t) => lodgeApi.remove(t, id)); router.replace('/dashboard/lodges'); } catch (e) { setError(errorText(e)); setConfirmDelete(false); setBusy(null); }
  }

  if (id && !lodge) return error ? <p role="alert" className="mx-auto max-w-xl rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : <div className="mx-auto max-w-5xl space-y-4" aria-busy="true"><Skeleton className="h-12 rounded-card" /><Skeleton className="h-96 rounded-card" /></div>;

  const available = lodge ? ACTIONS.filter((a) => a.from.includes(lodge.status) && !(a.action === 'publish' && lodge.status === 'active')) : [];
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link href="/dashboard/lodges" className="tap inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden="true" />All lodges</Link>
      <h1 className="text-2xl font-bold tracking-tight">{lodge ? lodge.title : 'New lodge'}</h1>

      {notice ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{notice}</p> : null}
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}

      {lodge ? (
        <Card className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {available.map((a) => <Button key={a.action} size="sm" variant={a.action === 'publish' || a.action === 'renew' ? 'primary' : 'outline'} loading={busy === a.action} disabled={(a.action === 'publish' || a.action === 'renew' || a.action === 'relist') && lodge.publishIssues.length > 0} onClick={() => void act(a.action)}><a.icon className="size-4" aria-hidden="true" />{a.label}</Button>)}
            {['draft', 'rejected'].includes(lodge.status) ? <Button size="sm" variant="danger" onClick={() => setConfirmDelete(true)}><Trash2 className="size-4" aria-hidden="true" />Delete</Button> : null}
          </div>
          {lodge.status === 'active' && lodge.expiresAt ? <p className="text-xs text-muted-foreground">Listed until {formatDate(lodge.expiresAt)}. Renewing is free.</p> : null}
          {lodge.status === 'pending_review' ? <p className="text-xs text-muted-foreground">An admin is reviewing this lodge. You can still edit it.</p> : null}
          {lodge.escrow ? <p className="text-sm">A student has paid for this lodge. <Link className="font-medium text-primary" href={`/dashboard/lodge-bookings/${lodge.escrow.id}`}>Open the booking</Link></p> : null}
        </Card>
      ) : null}

      <LodgeForm key={lodge?.updatedAt ?? 'new'} initial={lodge} userId={userId} onSave={save} onPublish={saveAndPublish} />

      <Sheet open={confirmDelete} onOpenChange={(o) => !o && busy !== 'delete' && setConfirmDelete(false)} title="Delete this lodge?" description="Its photos are deleted too. This cannot be undone."
        footer={<div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setConfirmDelete(false)}>Keep it</Button><Button variant="danger" className="flex-1" loading={busy === 'delete'} onClick={() => void remove()}>Delete</Button></div>}><p className="text-sm text-muted-foreground">Only drafts and rejected lodges can be deleted. Live lodges are archived instead.</p></Sheet>
    </div>
  );
}
