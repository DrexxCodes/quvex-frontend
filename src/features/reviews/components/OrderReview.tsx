'use client';

import { Pencil, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { Access } from '@/features/orders/types';
import { formatDate } from '@/lib/format';
import { STAR_LABELS } from '../constants';
import type { OrderReviewData, ReviewTarget } from '../types';
import { ReviewEditor } from './ReviewEditor';
import { Stars } from './Stars';

const when = (iso: string) => formatDate(iso, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/**
 * The review an order or booking carries. The buyer sees it as "Your review" and, while the admin's edit window is open, can change it
 * (pass `edit`). The seller and admin see it read-only. A review Quvex removed is shown to the buyer with the reason.
 */
export function OrderReview({ review, viewer, edit }: {
  review: OrderReviewData;
  viewer: 'buyer' | 'seller' | 'admin';
  edit?: { target: ReviewTarget; access: Access; onChanged: () => Promise<void> | void };
}) {
  const [editing, setEditing] = useState(false);

  if (review.removed) {
    return (
      <Card className="space-y-1.5 border-danger/30 bg-danger-soft/40">
        <h3 className="flex items-center gap-2 font-semibold"><ShieldAlert className="size-4 text-danger" aria-hidden="true" />{viewer === 'buyer' ? 'Your review was removed' : 'Review removed'}</h3>
        {review.removalReason ? <p className="text-sm">Reason: {review.removalReason}</p> : null}
        {viewer === 'buyer' ? <p className="text-xs text-muted-foreground">It no longer counts towards the rating and cannot be changed or posted again.</p> : null}
      </Card>
    );
  }

  const canEdit = viewer === 'buyer' && edit && review.editableUntil;
  return (
    <Card className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold">{viewer === 'buyer' ? 'Your review' : "The buyer's review"}</h3>
        {canEdit && !editing ? <Button size="sm" variant="ghost" onClick={() => setEditing(true)}><Pencil className="size-4" aria-hidden="true" />Edit</Button> : null}
      </div>
      {editing && edit ? (
        <ReviewEditor target={edit.target} access={edit.access} initial={{ rating: review.rating, body: review.body }} onCancel={() => setEditing(false)} onDone={async () => { await edit.onChanged(); setEditing(false); }} />
      ) : (
        <>
          <div className="flex items-center gap-2">
            <Stars value={review.rating} size={18} />
            <span className="text-sm font-medium">{STAR_LABELS[review.rating - 1]}</span>
          </div>
          {review.body ? <p className="whitespace-pre-line text-sm leading-relaxed">{review.body}</p> : null}
          <p className="text-xs text-muted-foreground">
            {when(review.createdAt)}{review.editedAt ? ` · edited ${when(review.editedAt)}` : ''}
            {canEdit && review.editableUntil ? ` · you can edit this until ${when(review.editableUntil)}` : ''}
          </p>
        </>
      )}
    </Card>
  );
}
