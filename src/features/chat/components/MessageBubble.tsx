import { AlertCircle, Check, Clock } from 'lucide-react';
import { cn } from '@/lib/cn';
import { clockTime } from '../lib/messages';
import type { Attachment, Message, Person } from '../types';
import { AttachmentCard } from './AttachmentCard';
import { PersonAvatar } from './ChatAvatar';

interface Props {
  message: Message;
  mine: boolean;
  /** Who sent it, shown in rooms. */
  sender: Person | null;
  showSender: boolean;
  onOpenItem: (a: Attachment) => void;
  onRetry: (m: Message) => void;
  onDismiss: (m: Message) => void;
}

export function MessageBubble({ message: m, mine, sender, showSender, onOpenItem, onRetry, onDismiss }: Props) {
  if (m.kind === 'system') {
    return <p className="mx-auto my-1 max-w-[85%] rounded-full bg-muted px-3 py-1 text-center text-xs text-muted-foreground">{m.body}</p>;
  }
  return (
    <div className={cn('flex items-end gap-2', mine ? 'justify-end' : 'justify-start')}>
      {!mine && showSender ? (sender ? <PersonAvatar person={sender} size={28} /> : <span className="size-7 shrink-0" />) : !mine ? <span className="w-0" /> : null}
      <div className={cn('flex max-w-[82%] flex-col sm:max-w-[70%]', mine ? 'items-end' : 'items-start')}>
        {!mine && showSender && sender ? <span className="mb-0.5 ml-1 text-xs font-medium text-muted-foreground">{sender.name}</span> : null}
        <div className={cn('space-y-2 rounded-2xl px-3.5 py-2.5', mine ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md bg-card text-card-foreground shadow-card', m.state === 'sending' && 'opacity-70')}>
          {m.attachment ? <AttachmentCard item={m.attachment} onOpen={onOpenItem} mine={mine} className="min-w-56" /> : null}
          {m.body ? <p className="whitespace-pre-wrap break-words text-[15px] leading-snug [overflow-wrap:anywhere]">{m.body}</p> : null}
        </div>
        <span className="mt-1 flex items-center gap-1 px-1 text-[11px] text-muted-foreground">
          {m.state === 'failed' ? (
            <>
              <AlertCircle className="size-3 text-danger" aria-hidden="true" />
              <span className="text-danger">Not sent</span>
              <button type="button" onClick={() => onRetry(m)} className="font-semibold text-primary underline">Retry</button>
              <button type="button" onClick={() => onDismiss(m)} className="underline">Delete</button>
            </>
          ) : m.state === 'sending' ? (
            <><Clock className="size-3" aria-hidden="true" />Sending</>
          ) : (
            <>{clockTime(m.createdAt)}{mine ? <Check className="size-3" aria-label="Sent" /> : null}</>
          )}
        </span>
      </div>
    </div>
  );
}
