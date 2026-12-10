'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { DatePicker } from '@/components/ui/DatePicker';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Switch } from '@/components/ui/Switch';
import { errorText, useAuthedApi } from '@/features/orders';
import { dayLabel } from '@/lib/calendar-math';
import { formatNaira, koboToNairaText, nairaToKobo } from '@/lib/format';
import { walletAdminApi } from '../api';
import type { AdminQuestion, AdminSeller, FeeTable, FeeTier, Freeze, FreezeScope, NewFreeze } from '../types';

const Err = ({ text }: { text: string | null }) => (text ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{text}</p> : null);
const SCOPES: Array<{ key: FreezeScope; label: string; hint: string }> = [
  { key: 'seller_day', label: 'One seller, one day', hint: 'That day cannot be withdrawn for this seller.' },
  { key: 'global_day', label: 'One day, everyone', hint: 'That sale day is locked for every seller.' },
  { key: 'payout_date', label: 'Pause payouts', hint: 'No withdrawals can be made on these dates.' },
];
const describe = (f: Freeze) => (f.scope === 'seller_day' ? `${f.storeName ?? 'Seller'}: ${dayLabel(f.day!)}` : f.scope === 'global_day' ? `Everyone: ${dayLabel(f.day!)}` : `Payouts paused ${dayLabel(f.dateFrom!)} to ${dayLabel(f.dateTo!)}`);

function SellerFind({ onPick, label = 'Find a seller' }: { onPick: (s: AdminSeller) => void; label?: string }) {
  const { run } = useAuthedApi();
  const [q, setQ] = useState('');
  const [items, setItems] = useState<AdminSeller[]>([]);
  useEffect(() => {
    const id = setTimeout(() => { void run((t) => walletAdminApi.sellers(t, q)).then(setItems).catch(() => setItems([])); }, 300);
    return () => clearTimeout(id);
  }, [q, run]);
  return (
    <div className="space-y-2">
      <Field label={label}>{(a) => <Input id={a.id} placeholder="Store name or username" value={q} onChange={(e) => setQ(e.target.value)} />}</Field>
      <ul className="max-h-48 divide-y divide-border overflow-y-auto rounded-card bg-soft text-sm">
        {items.map((s) => <li key={s.id}><button type="button" className="flex min-h-11 w-full items-center justify-between gap-2 px-3 text-left hover:bg-muted" onClick={() => onPick(s)}><span>{s.storeName} <span className="text-muted-foreground">@{s.username}</span></span><span className="tabular-nums">{formatNaira(s.balanceKobo)}</span></button></li>)}
        {!items.length ? <li className="px-3 py-3 text-muted-foreground">No sellers found.</li> : null}
      </ul>
    </div>
  );
}

function Freezes() {
  const { run, signedIn } = useAuthedApi();
  const [items, setItems] = useState<Freeze[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState<FreezeScope>('seller_day');
  const [seller, setSeller] = useState<AdminSeller | null>(null);
  const [day, setDay] = useState('');
  const [to, setTo] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { setItems(await run((t) => walletAdminApi.freezes(t, 'active'))); } catch (e) { setError(errorText(e)); }
  }, [run]);
  useEffect(() => { if (!signedIn) return; const id = setTimeout(() => { void load(); }, 0); return () => clearTimeout(id); }, [signedIn, load]);

  const body = (): NewFreeze | null => {
    if (reason.trim().length < 3 || !day) return null;
    if (scope === 'seller_day') return seller ? { scope, businessId: seller.id, day, reason: reason.trim() } : null;
    if (scope === 'global_day') return { scope, day, reason: reason.trim() };
    return to && to >= day ? { scope, dateFrom: day, dateTo: to, reason: reason.trim() } : null;
  };
  async function create() {
    const b = body();
    if (!b) return;
    setBusy('new'); setError(null);
    try { await run((t) => walletAdminApi.freeze(t, b)); setOpen(false); setReason(''); setDay(''); setTo(''); setSeller(null); await load(); } catch (e) { setError(errorText(e)); } finally { setBusy(null); }
  }
  async function lift(f: Freeze) {
    setBusy(f.id); setError(null);
    try { await run((t) => walletAdminApi.lift(t, f.id)); await load(); } catch (e) { setError(errorText(e)); } finally { setBusy(null); }
  }
  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2"><h2 className="font-semibold">Freezes</h2><Button size="sm" onClick={() => setOpen(true)}><Plus className="size-4" aria-hidden />New freeze</Button></div>
      <Err text={error} />
      {!items ? <Skeleton className="h-16" /> : !items.length ? <p className="text-sm text-muted-foreground">No active freezes.</p> : (
        <ul className="divide-y divide-border">
          {items.map((f) => (
            <li key={f.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div><p className="font-medium">{describe(f)}</p><p className="text-xs text-muted-foreground">{f.reason}</p></div>
              <Button size="sm" variant="secondary" loading={busy === f.id} onClick={() => void lift(f)}>Lift</Button>
            </li>
          ))}
        </ul>
      )}
      <Sheet open={open} onOpenChange={(o) => !o && !busy && setOpen(false)} title="New freeze" size="md" footer={<Button className="w-full" disabled={!body()} loading={busy === 'new'} onClick={() => void create()}>Freeze</Button>}>
        <div className="space-y-4 pb-2">
          <div className="flex flex-wrap gap-2">{SCOPES.map((s) => <Chip key={s.key} selected={scope === s.key} onClick={() => setScope(s.key)}>{s.label}</Chip>)}</div>
          <p className="text-sm text-muted-foreground">{SCOPES.find((s) => s.key === scope)!.hint}</p>
          {scope === 'seller_day' ? (seller ? <div className="flex items-center justify-between rounded-card bg-soft px-3 py-2 text-sm"><span>{seller.storeName}</span><button type="button" className="text-primary hover:underline" onClick={() => setSeller(null)}>Change</button></div> : <SellerFind onPick={setSeller} />) : null}
          <div className={scope === 'payout_date' ? 'grid grid-cols-2 gap-3' : ''}>
            <div className="space-y-1.5"><p className="text-sm font-medium">{scope === 'payout_date' ? 'From' : 'Sale day'}</p><DatePicker label={scope === 'payout_date' ? 'From date' : 'Sale day'} value={day} onChange={setDay} /></div>
            {scope === 'payout_date' ? <div className="space-y-1.5"><p className="text-sm font-medium">To</p><DatePicker label="To date" value={to} min={day || undefined} onChange={setTo} /></div> : null}
          </div>
          <Field label="Reason (sellers see this)">{(a) => <Textarea id={a.id} rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
        </div>
      </Sheet>
    </Card>
  );
}

function Fees() {
  const { run, signedIn } = useAuthedApi();
  const [rows, setRows] = useState<Array<{ min: string; max: string; fee: string }> | null>(null);
  const [flat, setFlat] = useState('');
  const [useFlat, setUseFlat] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const fill = (t: FeeTable) => {
    setRows(t.tiers.map((x) => ({ min: koboToNairaText(x.minKobo), max: x.maxKobo === null ? '' : koboToNairaText(x.maxKobo), fee: koboToNairaText(x.feeKobo) })));
    setUseFlat(t.flatOverrideKobo !== null);
    setFlat(t.flatOverrideKobo === null ? '' : koboToNairaText(t.flatOverrideKobo));
  };
  useEffect(() => { if (signedIn) void run((t) => walletAdminApi.fees(t)).then(fill).catch((e) => setError(errorText(e))); }, [signedIn, run]);

  const edit = (i: number, k: 'min' | 'max' | 'fee', v: string) => { setSaved(false); setRows((r) => r!.map((x, j) => (j === i ? { ...x, [k]: v.replace(/[^\d.]/g, '') } : x))); };
  async function save() {
    if (!rows) return;
    setBusy(true); setError(null);
    const tiers: FeeTier[] = [];
    for (const r of rows) {
      const min = nairaToKobo(r.min || '0'); const fee = nairaToKobo(r.fee || '0'); const max = r.max === '' ? null : nairaToKobo(r.max);
      if (min === null || fee === null || (r.max !== '' && max === null)) { setError('Check the amounts: use numbers like 5000 or 5000.01.'); setBusy(false); return; }
      tiers.push({ minKobo: min, maxKobo: max, feeKobo: fee });
    }
    const flatKobo = useFlat ? nairaToKobo(flat || '0') : null;
    try { fill(await run((t) => walletAdminApi.saveFees(t, { tiers, flatOverrideKobo: flatKobo }))); setSaved(true); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div><h2 className="font-semibold">Payout fee</h2><p className="text-sm text-muted-foreground">What Paystack charges us to send money out. Tiers must cover every amount with no gaps. Applies to new withdrawals.</p></div>
      {!rows ? <Skeleton className="h-24" /> : (
        <>
          <ul className="space-y-2">
            {rows.map((r, i) => (
              <li key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-2">
                {(['min', 'max', 'fee'] as const).map((k) => (
                  <Field key={k} label={k === 'min' ? 'From (₦)' : k === 'max' ? 'To (₦)' : 'Fee (₦)'} hint={k === 'max' && !r.max ? 'No limit' : undefined}>{(a) => <Input id={a.id} inputMode="decimal" value={r[k]} onChange={(e) => edit(i, k, e.target.value)} className="h-11 px-3 text-sm" />}</Field>
                ))}
                <Button size="icon" variant="ghost" aria-label={`Remove tier ${i + 1}`} disabled={rows.length === 1} onClick={() => setRows((x) => x!.filter((_, j) => j !== i))}><Trash2 className="size-4" aria-hidden /></Button>
              </li>
            ))}
          </ul>
          <Button size="sm" variant="secondary" onClick={() => setRows((x) => [...x!, { min: '', max: '', fee: '' }])}><Plus className="size-4" aria-hidden />Add tier</Button>
          <div className="flex items-center justify-between gap-3 rounded-card bg-soft px-3 py-3">
            <div><p className="text-sm font-medium">Use one flat fee instead</p><p className="text-xs text-muted-foreground">Overrides the tiers for every withdrawal.</p></div>
            <Switch checked={useFlat} onCheckedChange={(v) => { setUseFlat(v); setSaved(false); }} aria-label="Use one flat payout fee" />
          </div>
          {useFlat ? <Field label="Flat fee (₦)">{(a) => <Input id={a.id} inputMode="decimal" value={flat} onChange={(e) => { setFlat(e.target.value.replace(/[^\d.]/g, '')); setSaved(false); }} />}</Field> : null}
          <Err text={error} />
          <div className="flex items-center gap-3"><Button loading={busy} onClick={() => void save()}>Save fees</Button>{saved ? <span role="status" className="text-sm text-success">Saved</span> : null}</div>
        </>
      )}
      {!rows ? <Err text={error} /> : null}
    </Card>
  );
}

function Questions() {
  const { run, signedIn } = useAuthedApi();
  const [items, setItems] = useState<AdminQuestion[] | null>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (signedIn) void run((t) => walletAdminApi.questions(t)).then(setItems).catch((e) => setError(errorText(e))); }, [signedIn, run]);

  async function go(fn: (t: string) => Promise<AdminQuestion[]>) {
    setBusy(true); setError(null);
    try { setItems(await run(fn)); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div><h2 className="font-semibold">Security questions</h2><p className="text-sm text-muted-foreground">Sellers pick 3 when they set a PIN. Switching one off hides it from new sellers; existing answers keep working.</p></div>
      {!items ? <Skeleton className="h-20" /> : (
        <ul className="divide-y divide-border">
          {items.map((q) => (
            <li key={q.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className={q.active ? '' : 'text-muted-foreground line-through'}>{q.question}</span>
              <Switch checked={q.active} disabled={busy} onCheckedChange={(v) => void go((t) => walletAdminApi.patchQuestion(t, q.id, { active: v }))} aria-label={`${q.question}: ${q.active ? 'on' : 'off'}`} />
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Input aria-label="New question" placeholder="Add a question" maxLength={160} value={text} onChange={(e) => setText(e.target.value)} className="h-11" />
        <Button disabled={text.trim().length < 8} loading={busy} onClick={() => void go((t) => walletAdminApi.addQuestion(t, text.trim())).then(() => setText(''))}>Add</Button>
      </div>
      <Err text={error} />
    </Card>
  );
}

function PinUnlock() {
  const { run } = useAuthedApi();
  const [seller, setSeller] = useState<AdminSeller | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function unlock() {
    if (!seller) return;
    setBusy(true); setError(null); setMsg(null);
    try { await run((t) => walletAdminApi.unlockPin(t, seller.id, reason.trim())); setMsg(`${seller.storeName} can try their PIN again.`); setSeller(null); setReason(''); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div><h2 className="font-semibold">Unlock a seller&rsquo;s PIN</h2><p className="text-sm text-muted-foreground">Wrong PINs lock withdrawals for a while. Unlock early once you have verified the seller.</p></div>
      {seller ? (
        <>
          <div className="flex items-center justify-between gap-2 rounded-card bg-soft px-3 py-2 text-sm">
            <span>{seller.storeName} {seller.pinLockedUntil || seller.resetLockedUntil ? <Badge tone="danger">Locked</Badge> : <Badge tone="neutral">Not locked</Badge>}</span>
            <button type="button" className="text-primary hover:underline" onClick={() => setSeller(null)}>Change</button>
          </div>
          <Field label="Reason">{(a) => <Input id={a.id} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
          <Button disabled={reason.trim().length < 3} loading={busy} onClick={() => void unlock()}>Unlock PIN</Button>
        </>
      ) : <SellerFind onPick={setSeller} />}
      {msg ? <p role="status" className="text-sm text-success">{msg}</p> : null}
      <Err text={error} />
    </Card>
  );
}

export function AdminPayoutControls() {
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><h1 className="text-2xl font-bold tracking-tight">Payout controls</h1><p className="text-sm text-muted-foreground">Freeze payouts, set the payout fee, and manage withdrawal security.</p></div>
      <Freezes />
      <Fees />
      <Questions />
      <PinUnlock />
    </div>
  );
}
