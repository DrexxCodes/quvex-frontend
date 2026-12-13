'use client';

import { Send } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { plural } from '@/lib/format';
import { notificationsApi } from '../api';
import { APP_PAGES, buildLink, GROUP_LABEL } from '../lib/pages';
import type { LinkMode } from '../lib/pages';
import type { Group, SendResult, Target } from '../types';

type Who = 'user' | Group;
const WHO: Array<{ key: Who; label: string }> = [
  { key: 'user', label: 'One person' },
  { key: 'buyers', label: 'Buyers' },
  { key: 'sellers', label: 'Sellers' },
  { key: 'staff', label: 'Admins' },
  { key: 'all', label: 'Everyone' },
];
const select = 'h-12 w-full rounded-2xl border border-transparent bg-input px-4 text-base focus:border-ring focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/30';

/** Write a message, choose who gets it and where it leads, then confirm. A group send asks once more before it goes. */
export function AdminCompose({ onSent }: { onSent: () => void }) {
  const { run } = useAuthedApi();
  const [who, setWho] = useState<Who>('buyers');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mode, setMode] = useState<LinkMode>('none');
  const [page, setPage] = useState('/');
  const [url, setUrl] = useState('');
  const [inApp, setInApp] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SendResult | null>(null);

  const link = buildLink(mode, page, url);
  const problem = !title.trim() ? 'Write a title' : !body.trim() ? 'Write the message' : who === 'user' && !/^\S+@\S+\.\S+$/.test(email.trim()) ? 'Enter the email of the person' : link.error ?? null;

  function review() {
    setResult(null);
    setError(problem);
    if (!problem) setConfirming(true);
  }

  async function send() {
    const target: Target = who === 'user' ? { type: 'user', email: email.trim() } : { type: 'group', group: who };
    setBusy(true);
    setError(null);
    try {
      const out = await run((t) => notificationsApi.send(t, { target, title: title.trim(), body: body.trim(), ...(link.link ? { link: link.link } : {}), inApp }));
      setResult(out);
      setTitle('');
      setBody('');
      onSent();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  const audience = who === 'user' ? (email.trim() || 'this person') : GROUP_LABEL[who].toLowerCase();

  return (
    <Card className="space-y-4 p-4">
      <h2 className="text-sm font-semibold">New message</h2>
      <div className="space-y-1.5">
        <p className="text-sm font-medium" id="who-label">Send to</p>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby="who-label">
          {WHO.map((w) => <Chip key={w.key} selected={who === w.key} onClick={() => { setWho(w.key); setConfirming(false); }}>{w.label}</Chip>)}
        </div>
        {who !== 'user' ? <p className="text-sm text-muted-foreground">{who === 'staff' ? 'Every active admin who holds at least one permission.' : who === 'all' ? 'Every account.' : `Every ${who === 'buyers' ? 'buyer' : 'seller'} account.`}</p> : null}
      </div>
      {who === 'user' ? (
        <Field label="Their email" hint="The email they signed up with.">
          {(f) => <Input id={f.id} type="email" inputMode="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" aria-describedby={f.describedBy} />}
        </Field>
      ) : null}

      <Field label="Title" hint={`${title.length}/120`}>
        {(f) => <Input id={f.id} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} aria-describedby={f.describedBy} />}
      </Field>
      <Field label="Message" hint={`${body.length}/500`}>
        {(f) => <Textarea id={f.id} value={body} maxLength={500} onChange={(e) => setBody(e.target.value)} aria-describedby={f.describedBy} />}
      </Field>

      <div className="space-y-2">
        <p className="text-sm font-medium" id="link-label">When they tap it</p>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby="link-label">
          <Chip selected={mode === 'none'} onClick={() => setMode('none')}>Open notifications</Chip>
          <Chip selected={mode === 'page'} onClick={() => setMode('page')}>A page of the app</Chip>
          <Chip selected={mode === 'url'} onClick={() => setMode('url')}>A web address</Chip>
        </div>
        {mode === 'page' ? (
          <Field label="Page">
            {(f) => (
              <select id={f.id} value={page} onChange={(e) => setPage(e.target.value)} className={select}>
                {APP_PAGES.map((g) => <optgroup key={g.group} label={g.group}>{g.pages.map((p) => <option key={p.path} value={p.path}>{p.label}</option>)}</optgroup>)}
              </select>
            )}
          </Field>
        ) : null}
        {mode === 'url' ? (
          <Field label="Web address" hint="Opens in a new tab. Must start with https://">
            {(f) => <Input id={f.id} type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/offer" aria-describedby={f.describedBy} />}
          </Field>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3 rounded-card bg-muted/60 px-3 py-2">
        <div className="min-w-0">
          <p className="text-sm font-medium" id="inapp-label">Also add to their notification list</p>
          <p className="text-xs text-muted-foreground">Off sends the push only; people without push on will not see it.</p>
        </div>
        <Switch checked={inApp} onCheckedChange={setInApp} aria-labelledby="inapp-label" />
      </div>

      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      {result ? (
        <p role="status" className="rounded-card bg-success-soft px-3 py-2 text-sm text-success">
          Sent to {plural(result.recipients, 'person', 'people')}. Push reached {result.pushSent} of {plural(result.pushDevices, 'device')}.
          {result.pushError ? <span className="mt-1 block text-danger">Push problem: {result.pushError}</span> : null}
        </p>
      ) : null}

      {confirming ? (
        <div className="space-y-3 rounded-card border border-border p-3" role="alertdialog" aria-label="Confirm send">
          <p className="text-sm">Send <strong>{title.trim()}</strong> to <strong>{audience}</strong>? This cannot be undone.</p>
          <div className="flex gap-2">
            <Button loading={busy} onClick={() => void send()}><Send className="size-4" aria-hidden="true" />Send now</Button>
            <Button variant="ghost" disabled={busy} onClick={() => setConfirming(false)}>Back</Button>
          </div>
        </div>
      ) : (
        <Button onClick={review}><Send className="size-4" aria-hidden="true" />Review and send</Button>
      )}
    </Card>
  );
}
