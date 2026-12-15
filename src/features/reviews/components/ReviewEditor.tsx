'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { errorText } from '@/features/orders/hooks/use-api';
import type { Access } from '@/features/orders/types';
import { reviewsApi } from '../api';
import { REVIEW_MAX_LENGTH } from '../constants';
import type { ReviewTarget } from '../types';
import { StarInput } from './StarInput';

/** Stars, the optional words and a send button. Used to rate for the first time and to edit a review. */
export function ReviewEditor({ target, access, initial, onDone, onCancel }: {
  target: ReviewTarget;
  access: Access;
  /** Present when editing. */
  initial?: { rating: number; body: string | null };
  onDone: () => Promise<void> | void;
  onCancel?: () => void;
}) {
  const editing = Boolean(initial);
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [body, setBody] = useState(initial?.body ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const changed = !initial || rating !== initial.rating || body.trim() !== (initial.body ?? '');

  async function submit() {
    if (!rating || busy || !changed) return;
    setBusy(true);
    setError(null);
    try {
      const text = body.trim();
      const payload = { rating, ...(text ? { body: text } : {}) };
      await (editing ? reviewsApi.edit(access, target, payload) : reviewsApi.submit(access, target, payload));
      await onDone();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }

  const id = `review-${target.kind}-${target.id}`;
  return (
    <div className="space-y-3">
      <StarInput value={rating} onChange={setRating} disabled={busy} />
      {rating ? (
        <div className="space-y-1">
          <label htmlFor={id} className="text-sm font-medium">Write a review <span className="font-normal text-muted-foreground">(optional)</span></label>
          <Textarea id={id} value={body} maxLength={REVIEW_MAX_LENGTH} onChange={(e) => setBody(e.target.value)} disabled={busy} placeholder="What went well? Was it as described?" />
          <p className="text-right text-xs text-muted-foreground tabular-nums">{body.length}/{REVIEW_MAX_LENGTH}</p>
        </div>
      ) : null}
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
      <div className="flex gap-3">
        {onCancel ? <Button variant="outline" className="flex-1" disabled={busy} onClick={onCancel}>Cancel</Button> : null}
        <Button className="flex-1" disabled={!rating || !changed} loading={busy} onClick={() => void submit()}>{editing ? 'Save changes' : 'Submit review'}</Button>
      </div>
    </div>
  );
}
