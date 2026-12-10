'use client';

import { Landmark, Pencil, Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Switch } from '@/components/ui/Switch';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { locationsApi } from '../api';
import type { AdminLocation, LocationKind } from '../types';

const CHILD: Partial<Record<LocationKind, { kind: LocationKind; label: string }>> = {
  state: { kind: 'institution', label: 'school' }, institution: { kind: 'campus', label: 'campus' }, campus: { kind: 'zone', label: 'zone' },
};
const KIND_LABEL: Record<LocationKind, string> = { state: 'State', institution: 'School', campus: 'Campus', zone: 'Zone', hub: 'City hub' };

/** Add, rename and switch places on or off. A place is never deleted or moved: lodges and posts point at them. Switching one off hides everything under it. */
export function LocationsAdmin() {
  const { run, ready, signedIn } = useAuthedApi();
  const [all, setAll] = useState<AdminLocation[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sheet, setSheet] = useState<{ mode: 'add'; kind: LocationKind; parent: AdminLocation | null } | { mode: 'edit'; loc: AdminLocation } | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => run((t) => locationsApi.adminList(t)).then((l) => { setAll(l); setError(null); }).catch((e) => setError(errorText(e))), [run]);
  useEffect(() => { if (ready && signedIn) void load(); }, [ready, signedIn, load]);

  const kids = useMemo(() => {
    const m = new Map<string | null, AdminLocation[]>();
    for (const l of all ?? []) m.set(l.parentId, [...(m.get(l.parentId) ?? []), l]);
    return m;
  }, [all]);

  async function toggle(l: AdminLocation, on: boolean) {
    setBusy(l.id);
    try { const u = await run((t) => locationsApi.update(t, l.id, { isActive: on })); setAll((cur) => cur?.map((x) => (x.id === u.id ? u : x)) ?? null); setError(null); } catch (e) { setError(errorText(e)); } finally { setBusy(null); }
  }
  async function save() {
    if (!sheet || name.trim().length < 2) return setError('A name needs at least 2 characters.');
    setBusy('save'); setError(null);
    try {
      if (sheet.mode === 'add') await run((t) => locationsApi.create(t, { kind: sheet.kind, parentId: sheet.parent?.id ?? null, name: name.trim() }));
      else await run((t) => locationsApi.update(t, sheet.loc.id, { name: name.trim() }));
      setSheet(null); await load();
    } catch (e) { setError(errorText(e)); } finally { setBusy(null); }
  }
  const open = (s: NonNullable<typeof sheet>) => { setName(s.mode === 'edit' ? s.loc.name : ''); setError(null); setSheet(s); };

  const row = (l: AdminLocation, depth: number) => {
    const child = CHILD[l.kind];
    return (
      <li key={l.id}>
        <div className="flex items-center gap-3 py-2" style={{ paddingLeft: `${depth * 1.25}rem` }}>
          <span className="min-w-0 flex-1"><span className={`block truncate text-sm ${l.isActive ? 'font-medium' : 'text-muted-foreground line-through'}`}>{l.name}</span><span className="text-xs text-muted-foreground">{KIND_LABEL[l.kind]}</span></span>
          {!l.isActive ? <Badge tone="neutral">Off</Badge> : null}
          {child ? <Button size="sm" variant="ghost" aria-label={`Add a ${child.label} under ${l.name}`} onClick={() => open({ mode: 'add', kind: child.kind, parent: l })}><Plus className="size-4" aria-hidden="true" />{child.label}</Button> : null}
          <Button size="sm" variant="ghost" aria-label={`Rename ${l.name}`} onClick={() => open({ mode: 'edit', loc: l })}><Pencil className="size-4" aria-hidden="true" /></Button>
          <Switch checked={l.isActive} disabled={busy === l.id} onCheckedChange={(on) => void toggle(l, on)} aria-label={`${l.name} is ${l.isActive ? 'on' : 'off'}`} />
        </div>
        {kids.get(l.id)?.length ? <ul>{kids.get(l.id)!.map((c) => row(c, depth + 1))}</ul> : null}
      </li>
    );
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-start justify-between gap-3"><div><h1 className="text-2xl font-bold tracking-tight">Locations</h1><p className="text-sm text-muted-foreground">State, school, campus and lodge zone. Students pick from these on lodges, roommate posts and filters.</p></div></div>
      {error && !sheet ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
      {!all ? <Skeleton className="h-72 rounded-card" /> : (
        <>
          <Card className="space-y-2">
            <div className="flex items-center justify-between"><h2 className="font-semibold tracking-tight">States and campuses</h2><Button size="sm" variant="outline" onClick={() => open({ mode: 'add', kind: 'state', parent: null })}><Plus className="size-4" aria-hidden="true" />State</Button></div>
            {kids.get(null)?.filter((l) => l.kind === 'state').length ? <ul className="divide-y divide-border/50">{kids.get(null)!.filter((l) => l.kind === 'state').map((l) => row(l, 0))}</ul> : <p className="py-6 text-center text-sm text-muted-foreground">No states yet.</p>}
          </Card>
          <Card className="space-y-2">
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Landmark className="size-4 text-muted-foreground" aria-hidden="true" /><h2 className="font-semibold tracking-tight">City hubs</h2></div><Button size="sm" variant="outline" onClick={() => open({ mode: 'add', kind: 'hub', parent: null })}><Plus className="size-4" aria-hidden="true" />Hub</Button></div>
            <p className="text-xs text-muted-foreground">Where Alumni and NYSC corpers can move their location to.</p>
            <ul className="divide-y divide-border/50">{(kids.get(null) ?? []).filter((l) => l.kind === 'hub').map((l) => row(l, 0))}</ul>
          </Card>
        </>
      )}
      <Sheet open={Boolean(sheet)} onOpenChange={(o) => !o && !busy && setSheet(null)} title={sheet?.mode === 'add' ? `Add ${KIND_LABEL[sheet.kind].toLowerCase()}` : 'Rename'} description={sheet?.mode === 'add' && sheet.parent ? `Under ${sheet.parent.name}` : undefined}
        footer={<Button size="lg" className="w-full" loading={busy === 'save'} onClick={() => void save()}>{sheet?.mode === 'add' ? 'Add' : 'Save'}</Button>}>
        <Field label="Name" error={error ?? undefined}>{(a) => <Input id={a.id} value={name} maxLength={80} autoFocus onChange={(e) => setName(e.target.value)} />}</Field>
      </Sheet>
    </div>
  );
}
