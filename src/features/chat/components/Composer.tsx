'use client';

import { Paperclip, SendHorizonal } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { MESSAGE_MAX } from '../constants';

interface Props {
  disabled?: boolean;
  closedNote?: string;
  canAttach: boolean;
  onSend: (body: string) => void;
  onAttach: () => void;
}

/** Enter sends on a keyboard, Shift+Enter makes a new line. On a phone the button sends and Enter is a new line. */
export function Composer({ disabled, closedNote, canAttach, onSend, onAttach }: Props) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);
  const trimmed = text.trim();

  const grow = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  };
  const send = () => {
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
    requestAnimationFrame(() => {
      grow();
      ref.current?.focus();
    });
  };

  if (disabled) return <p className="border-t border-border/60 bg-card px-4 py-4 text-center text-sm text-muted-foreground">{closedNote ?? 'You cannot send messages here.'}</p>;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className="flex items-end gap-2 border-t border-border/60 bg-card px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      {canAttach ? <Button variant="secondary" size="icon" onClick={onAttach} aria-label="Share an item from your catalog"><Paperclip className="size-5" aria-hidden="true" /></Button> : null}
      <textarea
        ref={ref}
        value={text}
        rows={1}
        maxLength={MESSAGE_MAX}
        placeholder="Write a message"
        aria-label="Message"
        onChange={(e) => {
          setText(e.target.value);
          grow();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia('(pointer: fine)').matches) {
            e.preventDefault();
            send();
          }
        }}
        className="max-h-36 min-h-11 flex-1 resize-none rounded-3xl border border-transparent bg-input px-4 py-2.5 text-base leading-snug placeholder:text-muted-foreground/80 focus:border-ring focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/30"
      />
      <Button type="submit" size="icon" disabled={!trimmed} aria-label="Send"><SendHorizonal className="size-5" aria-hidden="true" /></Button>
    </form>
  );
}
