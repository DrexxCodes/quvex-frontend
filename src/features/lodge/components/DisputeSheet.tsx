'use client';

import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Field, Textarea } from '@/components/ui/Input';
import { errorText } from '@/features/orders/hooks/use-api';
import type { Booking } from '../types';
import { EvidencePicker } from './EvidencePicker';

type Submit = (body: { text: string; photos: string[] }) => Promise<Booking>;

/** Opens a dispute (a reason of at least 10 characters) or adds a note to an open one. Both take photos. */
export function DisputeSheet({ mode, open, userId, onClose, onSubmit, onDone }: { mode: 'open' | 'note'; open: boolean; userId: string | null; onClose: () => void; onSubmit: Submit; onDone: (b: Booking) => void }) {
  const [text, setText] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isOpen = mode === 'open';
  const min = isOpen ? 10 : 1;

  async function submit() {
    if (text.trim().length < min) return setError(isOpen ? 'Tell us what went wrong (at least 10 characters).' : 'Write your note first.');
    setError(null);
    setBusy(true);
    try {
      const b = await onSubmit({ text: text.trim(), photos });
      setText(''); setPhotos([]);
      onDone(b);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => !o && !busy && onClose()}
      title={isOpen ? 'Open a dispute' : 'Add a note'}
      description={isOpen ? 'The money is frozen until Quvex decides. Be specific and add photos if you can.' : 'Both sides and Quvex can see this.'}
      footer={<Button size="lg" variant={isOpen ? 'danger' : 'primary'} className="w-full" loading={busy} onClick={() => void submit()}>{isOpen ? 'Freeze the money and open dispute' : 'Send note'}</Button>}
    >
      <div className="space-y-5">
        <Field label={isOpen ? 'What went wrong?' : 'Your note'} error={error ?? undefined}>{(a) => <Textarea id={a.id} rows={5} maxLength={isOpen ? 1000 : 2000} value={text} onChange={(e) => setText(e.target.value)} placeholder={isOpen ? 'The room is not what was shown, there is no water...' : 'Add anything that helps Quvex decide'} />}</Field>
        <EvidencePicker userId={userId} photos={photos} onChange={setPhotos} />
      </div>
    </Sheet>
  );
}
