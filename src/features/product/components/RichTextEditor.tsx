'use client';

import { Bold, Italic, List, ListOrdered } from 'lucide-react';
import { useRef, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';
import { continueList, removeEmptyMarker, toggleList } from '../richtext-edit';

interface Props {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  maxLength?: number;
  invalid?: boolean;
  describedBy?: string | undefined;
  placeholder?: string;
}

/** Textarea with a small toolbar (bold, italic, bullets, numbers). Enter continues a list; Enter or Backspace on an empty item ends it. Stores the safe markup from `richtext.ts`. */
export function RichTextEditor({ id, value, onChange, maxLength = 20000, invalid, describedBy, placeholder }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  function edit(fn: (text: string, start: number, end: number) => { text: string; start: number; end: number }) {
    const el = ref.current;
    if (!el) return;
    const r = fn(value, el.selectionStart, el.selectionEnd);
    onChange(r.text.slice(0, maxLength));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(r.start, r.end);
    });
  }

  function apply(kind: 'bold' | 'italic' | 'ul' | 'ol') {
    if (kind === 'bold' || kind === 'italic') {
      const mark = kind === 'bold' ? '**' : '_';
      edit((t, s, e) => {
        const sel = t.slice(s, e) || 'text';
        return { text: `${t.slice(0, s)}${mark}${sel}${mark}${t.slice(e)}`, start: s + mark.length, end: s + mark.length + sel.length };
      });
      return;
    }
    edit((t, s, e) => toggleList(t, s, e, kind));
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.nativeEvent.isComposing || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key !== 'Enter' && e.key !== 'Backspace') return;
    const el = e.currentTarget;
    const run = e.key === 'Enter' ? continueList : removeEmptyMarker;
    const r = run(el.value, el.selectionStart, el.selectionEnd);
    if (!r) return;
    e.preventDefault();
    edit(() => r);
  }

  const tools = [
    { label: 'Bold', icon: Bold, kind: 'bold' },
    { label: 'Italic', icon: Italic, kind: 'italic' },
    { label: 'Bulleted list', icon: List, kind: 'ul' },
    { label: 'Numbered list', icon: ListOrdered, kind: 'ol' },
  ] as const;

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-transparent bg-input focus-within:border-ring focus-within:bg-card focus-within:ring-2 focus-within:ring-ring/30', invalid && 'border-danger')}>
      <div className="flex gap-1 border-b border-border/60 px-2 py-1.5" role="toolbar" aria-label="Formatting">
        {tools.map((t) => (
          <button key={t.label} type="button" aria-label={t.label} title={t.label} onClick={() => apply(t.kind)} className="tap grid place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
            <t.icon className="size-4" aria-hidden="true" />
          </button>
        ))}
      </div>
      <textarea
        ref={ref}
        id={id}
        value={value}
        rows={7}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className="block min-h-40 w-full resize-y bg-transparent px-4 py-3 text-base outline-none placeholder:text-muted-foreground/80"
      />
    </div>
  );
}
