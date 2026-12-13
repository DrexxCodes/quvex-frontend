'use client';

import { ArrowLeft, BellOff, Bell, Copy, Flag, LogOut, Pencil, Store, UserMinus, UserPlus, X } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { formatDate } from '@/lib/format';
import { chatApi } from '../api';
import { DEFAULT_COVER } from '@/features/seller';
import { ROOM_MAX } from '../constants';
import type { Attachment, Conversation, ConversationDetail, PeerProfile, Person } from '../types';
import { AttachmentCard } from './AttachmentCard';
import { PersonAvatar } from './ChatAvatar';

interface Props {
  conversation: Conversation;
  detail: ConversationDetail | null;
  onClose: () => void;
  onOpenItem: (a: Attachment) => void;
  onReport: (memberId: string | null) => void;
  onMute: () => void;
  onAddPeople: () => void;
  onChanged: () => void;
  onLeft: () => void;
}

const RECENT_TITLE = { merchant: 'Recent products', lodge_agent: 'Recent listings', student: 'Recent items' } as const;

/** The right pane. A direct chat shows the other person: cover, logo, bio, 10 recent items and a link to their store. A room shows its people. */
export function DetailsPanel({ conversation, detail, onClose, onOpenItem, onReport, onMute, onAddPeople, onChanged, onLeft }: Props) {
  const { run, signedIn } = useAuthedApi();
  const [viewing, setViewing] = useState<string | null>(conversation.kind === 'direct' ? (conversation.peer?.memberId ?? null) : null);
  const [profile, setProfile] = useState<PeerProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(conversation.name ?? '');
  const room = conversation.kind === 'group';
  const admin = conversation.myRole === 'admin';

  useEffect(() => {
    if (!viewing || !signedIn) return; // the session loads a moment after this mounts
    let alive = true;
    run((t) => chatApi.profile(t, conversation.id, viewing))
      .then((p) => alive && (setProfile(p), setError(null)))
      .catch((e: unknown) => alive && setError(errorText(e)));
    return () => {
      alive = false;
    };
  }, [viewing, conversation.id, signedIn, run]);

  const act = useCallback(async (fn: () => Promise<unknown>, after?: () => void) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      after?.();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }, []);

  const link = detail?.inviteCode ? `${typeof window === 'undefined' ? '' : window.location.origin}/chat/join/${detail.inviteCode}` : null;
  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy. Select the link and copy it yourself.');
    }
  };

  const header = (
    <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
      {room && viewing ? <Button variant="ghost" size="sm" onClick={() => { setViewing(null); setProfile(null); }}><ArrowLeft className="size-4" aria-hidden="true" />Room</Button> : <h2 className="text-base font-bold">{room ? 'Room info' : 'Details'}</h2>}
      <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close details"><X className="size-5" aria-hidden="true" /></Button>
    </div>
  );

  const person = (viewing && profile?.person.memberId === viewing ? profile : null);
  const profileView = viewing ? (
    !person && !error ? (
      <div className="space-y-3 p-4" aria-busy="true"><Skeleton className="h-28 rounded-card" /><Skeleton className="h-6 w-1/2" /><Skeleton className="h-20" /></div>
    ) : person ? (
      <ProfileBody profile={person} onOpenItem={onOpenItem} onReport={viewing !== conversation.myMemberId ? () => onReport(viewing) : null} />
    ) : null
  ) : null;

  return (
    <div className="flex h-full min-h-0 flex-col bg-card">
      {header}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {error ? <p role="alert" className="m-4 rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
        {!room || viewing ? profileView : (
          <div className="space-y-5 p-4">
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex -space-x-3">{(detail?.members ?? []).slice(0, 4).map((m) => <span key={m.memberId} className="rounded-full ring-2 ring-card"><PersonAvatar person={m} size={44} /></span>)}</div>
              {renaming ? (
                <form className="flex w-full gap-2" onSubmit={(e) => { e.preventDefault(); void act(() => run((t) => chatApi.rename(t, conversation.id, name.trim())), () => { setRenaming(false); onChanged(); }); }}>
                  <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label="Room name" className="h-10 min-w-0 flex-1 rounded-2xl bg-input px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/30" />
                  <Button size="sm" type="submit" loading={busy} disabled={name.trim().length < 2}>Save</Button>
                </form>
              ) : (
                <h3 className="flex items-center gap-1.5 text-lg font-bold">{conversation.name}{admin ? <button type="button" onClick={() => setRenaming(true)} aria-label="Rename room" className="rounded-full p-1.5 text-muted-foreground hover:bg-muted"><Pencil className="size-4" aria-hidden="true" /></button> : null}</h3>
              )}
              <p className="text-sm text-muted-foreground">{conversation.memberCount} of {ROOM_MAX} people</p>
              {conversation.status === 'closed' ? <Badge tone="warning">Closed</Badge> : null}
            </div>

            {admin && conversation.status === 'open' ? (
              <section className="space-y-2 rounded-card bg-soft p-3">
                <h4 className="text-sm font-semibold">Invite link</h4>
                {link ? (
                  <>
                    <p className="break-all rounded-xl bg-card px-3 py-2 text-xs text-muted-foreground">{link}</p>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="soft" onClick={() => void copy()}><Copy className="size-4" aria-hidden="true" />{copied ? 'Copied' : 'Copy'}</Button>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => void act(() => run((t) => chatApi.invite(t, conversation.id, 'create')), onChanged)}>New link</Button>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => void act(() => run((t) => chatApi.invite(t, conversation.id, 'disable')), onChanged)}>Turn off</Button>
                    </div>
                  </>
                ) : <Button size="sm" variant="soft" loading={busy} onClick={() => void act(() => run((t) => chatApi.invite(t, conversation.id, 'create')), onChanged)}>Create invite link</Button>}
                <p className="text-xs text-muted-foreground">Anyone with the link can join until the room has {ROOM_MAX} people.</p>
              </section>
            ) : null}

            <section className="space-y-1">
              <div className="flex items-center justify-between"><h4 className="text-sm font-semibold">People</h4>{admin && conversation.status === 'open' ? <Button size="sm" variant="soft" onClick={onAddPeople} disabled={conversation.memberCount >= ROOM_MAX}><UserPlus className="size-4" aria-hidden="true" />Add</Button> : null}</div>
              <ul>
                {(detail?.members ?? []).map((m: Person) => {
                  const me = m.memberId === conversation.myMemberId;
                  return (
                    <li key={m.memberId} className="flex items-center gap-2 rounded-card py-1.5">
                      <button type="button" disabled={me || m.avatarKind !== 'seller'} onClick={() => { setProfile(null); setViewing(m.memberId); }} className="flex min-w-0 flex-1 items-center gap-3 rounded-card px-1 py-1 text-left hover:bg-muted disabled:hover:bg-transparent">
                        <PersonAvatar person={m} size={36} />
                        <span className="min-w-0"><span className="block truncate text-sm font-medium">{m.name}{me ? ' (you)' : ''}</span>{m.role === 'admin' ? <span className="text-xs text-muted-foreground">Room admin</span> : null}</span>
                      </button>
                      {admin && !me ? <Button variant="ghost" size="icon" aria-label={`Remove ${m.name}`} disabled={busy} onClick={() => { if (window.confirm(`Remove ${m.name} from this room? They cannot rejoin with the link.`)) void act(() => run((t) => chatApi.removeMember(t, conversation.id, m.memberId)), onChanged); }}><UserMinus className="size-4" aria-hidden="true" /></Button> : null}
                    </li>
                  );
                })}
                {!detail ? <li><Skeleton className="h-10" /></li> : null}
              </ul>
            </section>
          </div>
        )}
      </div>

      <div className="space-y-1 border-t border-border/60 p-3">
        <Button variant="ghost" className="w-full justify-start" onClick={onMute}>{conversation.muted ? <Bell className="size-4" aria-hidden="true" /> : <BellOff className="size-4" aria-hidden="true" />}{conversation.muted ? 'Unmute notifications' : 'Mute notifications'}</Button>
        <Button variant="danger" className="w-full justify-start" onClick={() => onReport(room ? null : (conversation.peer?.memberId ?? null))}><Flag className="size-4" aria-hidden="true" />{room ? 'Report a person or this room' : 'Report this person'}</Button>
        {room && conversation.status === 'open' ? <Button variant="ghost" className="w-full justify-start text-danger" disabled={busy} onClick={() => { if (window.confirm('Leave this room?')) void act(() => run((t) => chatApi.leave(t, conversation.id)), onLeft); }}><LogOut className="size-4" aria-hidden="true" />Leave room</Button> : null}
      </div>
    </div>
  );
}

function ProfileBody({ profile: p, onOpenItem, onReport }: { profile: PeerProfile; onOpenItem: (a: Attachment) => void; onReport: (() => void) | null }) {
  const title = p.kind ? RECENT_TITLE[p.kind] : 'Recent items';
  return (
    <div className="pb-4">
      <div className="relative h-28 bg-primary-soft">
        {/* the store's own cover, or the same placeholder the store page uses */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.coverUrl ?? DEFAULT_COVER} alt="" className="size-full object-cover" />
        <span className="absolute -bottom-9 left-4 rounded-full ring-4 ring-card"><PersonAvatar person={p.person} size={72} /></span>
      </div>
      <div className="space-y-3 px-4 pt-11">
        <div className="space-y-1">
          <h3 className="text-lg font-bold leading-tight">{p.store?.storeName ?? p.person.name}</h3>
          <div className="flex flex-wrap items-center gap-2"><VerifiedBadge kind={p.person.badge} compact />{p.person.username ? <span className="text-sm text-muted-foreground">@{p.person.username}</span> : null}</div>
          {p.joinedAt ? <p className="text-xs text-muted-foreground">On Quvex since {formatDate(p.joinedAt, { month: 'short', year: 'numeric' })}</p> : null}
        </div>
        {p.bio ? <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{p.bio}</p> : null}
        <div className="flex flex-wrap gap-2">
          {p.store ? <Link href={`/seller/@${p.store.username}`} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"><Store className="size-4" aria-hidden="true" />Visit store</Link> : null}
          {onReport ? <Button variant="danger" size="icon" onClick={onReport} aria-label={`Report ${p.person.name}`}><Flag className="size-4" aria-hidden="true" /></Button> : null}
        </div>
        {p.recent.length ? (
          <section className="space-y-2">
            <h4 className="text-sm font-semibold">{title}</h4>
            <ul className="space-y-2">{p.recent.map((a) => <li key={`${a.type}:${a.id}`}><AttachmentCard item={a} onOpen={onOpenItem} /></li>)}</ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
