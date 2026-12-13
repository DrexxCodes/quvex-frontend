import { Users } from 'lucide-react';
import { Avatar } from '@/components/avatars';
import { cn } from '@/lib/cn';
import type { Conversation, Person } from '../types';

export function PersonAvatar({ person, size = 40 }: { person: Pick<Person, 'avatarSeed' | 'avatarKind' | 'logoUrl' | 'name'>; size?: number }) {
  return <Avatar seed={person.avatarSeed} kind={person.avatarKind} src={person.logoUrl} size={size} alt="" />;
}

/** A person's face for a direct chat, or up to three overlapping faces for a room. */
export function ChatAvatar({ conversation, size = 48, className }: { conversation: Conversation; size?: number; className?: string }) {
  if (conversation.kind === 'direct' && conversation.peer) return <PersonAvatar person={conversation.peer} size={size} />;
  const faces = conversation.previews.slice(0, 3);
  if (!faces.length) {
    return (
      <span className={cn('grid shrink-0 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground', className)} style={{ width: size, height: size }} aria-hidden="true">
        <Users className="size-1/2" />
      </span>
    );
  }
  const small = Math.round(size * 0.64);
  const far = size - small;
  const spots = faces.length === 2 ? [[0, 0], [far, far]] : [[0, 0], [0, far], [far, far / 2]];
  return (
    <span className={cn('relative shrink-0', className)} style={{ width: size, height: size }} aria-hidden="true">
      {faces.map((f, i) => (
        <span key={i} className="absolute rounded-full ring-2 ring-card" style={{ width: small, height: small, left: spots[i]?.[0], top: spots[i]?.[1] }}>
          <Avatar seed={f.seed} kind={f.kind} src={f.logoUrl} size={small} />
        </span>
      ))}
    </span>
  );
}
