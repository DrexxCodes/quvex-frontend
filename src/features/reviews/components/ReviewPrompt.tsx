import { Card } from '@/components/ui/Card';
import type { Access } from '@/features/orders/types';
import type { ReviewTarget } from '../types';
import { ReviewEditor } from './ReviewEditor';

/** Shown to the buyer once they have what they paid for: rate the seller (or the agent), optionally say why. One review each. */
export function ReviewPrompt({ target, who, access, onDone }: { target: ReviewTarget; who: string; access: Access; onDone: () => Promise<void> | void }) {
  return (
    <Card className="space-y-3">
      <div>
        <h3 className="font-semibold">How was {who}?</h3>
        <p className="text-sm text-muted-foreground">Your rating helps other students choose with confidence.</p>
      </div>
      <ReviewEditor target={target} access={access} onDone={onDone} />
    </Card>
  );
}
