'use client';

import { MessageCircle, Phone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { lodgeApi } from '../api';
import type { LodgeDetail } from '../types';

/**
 * The "digital inspection slip". The agent's number stays hidden until the student ticks the agreement: the lodge was found through Quvex,
 * the agency fee shown is understood, and payment goes through escrow. Then Call and a WhatsApp message with the lodge name already written.
 */
export function ContactBox({ lodge }: { lodge: LodgeDetail }) {
  const router = useRouter();
  const { run, signedIn } = useAuthedApi();
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [c, setC] = useState<{ phone: string; whatsapp: string | null; message: string } | null>(null);
  const wa = c?.whatsapp ? `https://wa.me/${c.whatsapp.replace(/\D/g, '').replace(/^0/, '234')}?text=${encodeURIComponent(c.message)}` : null;

  async function reveal() {
    if (!signedIn) return router.push(`/login?next=${encodeURIComponent(`/lodges/${lodge.slug}`)}`);
    setBusy(true); setError(null);
    try { setC(await run((t) => lodgeApi.contact(t, lodge.id))); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold tracking-tight">Talk to the agent</h2>
      {c ? (
        <div className="space-y-2"><div className="flex flex-wrap gap-2"><a href={`tel:${c.phone}`} className="tap inline-flex items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"><Phone className="size-4" aria-hidden="true" />Call</a>{wa ? <a href={wa} target="_blank" rel="noreferrer noopener" className="tap inline-flex items-center gap-2 rounded-full bg-success-soft px-5 text-sm font-medium text-success"><MessageCircle className="size-4" aria-hidden="true" />WhatsApp</a> : null}</div><p className="text-xs text-muted-foreground">Never pay the agent directly. Book through Quvex so your money is protected.</p></div>
      ) : (
        <>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" /><span>I found this lodge on Quvex and I understand the agency fee shown. I will pay only through Quvex escrow.</span></label>
          <Button variant="outline" className="w-full" disabled={!agree} loading={busy} onClick={() => void reveal()}>{signedIn ? 'Show call and WhatsApp' : 'Sign in to contact'}</Button>
          {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
        </>
      )}
    </Card>
  );
}
