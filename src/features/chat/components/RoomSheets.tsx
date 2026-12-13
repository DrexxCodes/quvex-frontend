'use client';

import { Check } from 'lucide-react';
import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { cn } from '@/lib/cn';
import { chatApi } from '../api';
import { ROOM_MAX } from '../constants';
import type { Conversation } from '../types';
import { PersonAvatar } from './ChatAvatar';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversations: Conversation[];
  /** Make a room (no roomId) or add to one (roomId, with how many people it already has). */
  room?: { id: string; memberCount: number } | null;
  onDone: (c: Conversation) => void;
}

/** Pick people from your own chats. A room holds at most 10 people, you included. */
export function RoomSheet({ open, onOpenChange, conversations, room = null, onDone }: Props) {
  const { run } = useAuthedApi();
  const [name, setName] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seen, setSeen] = useState(false);
  if (open && !seen) {
    setSeen(true);
    setName('');
    setPicked([]);
    setError(null);
  }
  if (!open && seen) setSeen(false);

  const people = conversations.filter((c) => c.kind === 'direct' && c.peer && c.status === 'open');
  const room_ = (room?.memberCount ?? 1) + picked.length;
  const full = room_ >= ROOM_MAX;
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : full ? p : [...p, id]));

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      if (room) {
        const out = await run((t) => chatApi.addMembers(t, room.id, picked));
        onDone(out.conversation);
      } else {
        const out = await run((t) => chatApi.createRoom(t, { name: name.trim(), withChatIds: picked }));
        onDone(out.conversation);
      }
      onOpenChange(false);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const ready = picked.length > 0 && (room || name.trim().length >= 2);
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={room ? 'Add people' : 'New group room'}
      description={`A room holds up to ${ROOM_MAX} people, including you. You can only add people you already chat with.${room ? ' Anyone already in the room is skipped.' : ''}`}
      size="sm"
      footer={<Button className="w-full" onClick={() => void submit()} loading={busy} disabled={!ready}>{room ? 'Add' : 'Create room'}{picked.length ? ` (${picked.length})` : ''}</Button>}
    >
      <div className="space-y-4">
        {!room ? <Field label="Room name">{({ id }) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="e.g. Ifite lodge hunters" />}</Field> : null}
        <p className="text-sm text-muted-foreground" aria-live="polite">{room_} of {ROOM_MAX} people{full ? ' (full)' : ''}</p>
        {!people.length ? <p className="rounded-card bg-soft px-4 py-8 text-center text-sm text-muted-foreground">Start a chat with someone first, then you can add them to a room.</p> : null}
        <ul className="space-y-1">
          {people.map((c) => {
            const on = picked.includes(c.id);
            return (
              <li key={c.id}>
                <button type="button" onClick={() => toggle(c.id)} aria-pressed={on} disabled={!on && full} className={cn('flex w-full items-center gap-3 rounded-card px-3 py-2.5 text-left transition-colors disabled:opacity-50', on ? 'bg-primary-soft' : 'hover:bg-muted')}>
                  <PersonAvatar person={c.peer!} size={40} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{c.peer!.name}</span>{c.peer!.username ? <span className="block truncate text-xs text-muted-foreground">@{c.peer!.username}</span> : null}</span>
                  <span className={cn('grid size-6 place-items-center rounded-full border', on ? 'border-transparent bg-primary text-primary-foreground' : 'border-border')}>{on ? <Check className="size-4" aria-hidden="true" /> : null}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
      </div>
    </Sheet>
  );
}
