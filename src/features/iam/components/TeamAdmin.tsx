'use client';

import { ChevronRight, ShieldCheck, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/avatars';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { plural } from '@/lib/format';
import { iamApi } from '../api';
import type { TeamMember } from '../types';
import { AddMemberSheet } from './AddMemberSheet';
import { MemberSheet } from './MemberSheet';
import { useCan, useScopes } from './ScopeProvider';

/** Teams: everyone with admin access and what each person may do. Cards on phones, a two-column grid from `lg`. */
export function TeamAdmin() {
  const { run, signedIn } = useAuthedApi();
  const { isSuper, userId: me, catalog } = useScopes();
  const canManage = useCan('team.manage');
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    run((t) => iamApi.team(t)).then((r) => live && (setMembers(r), setError(null))).catch((e) => live && setError(errorText(e)));
    return () => { live = false; };
  }, [run, signedIn, tick]);

  const open = members?.find((m) => m.userId === openId) ?? null;
  const total = catalog.length;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">Teams</h1>
          <p className="text-sm text-muted-foreground">Everyone with admin access, and exactly what each person can see and do. Changes apply on their next click.</p>
        </div>
        {isSuper ? <Button onClick={() => setAdding(true)}><UserPlus className="size-4" aria-hidden="true" />Add teammate</Button> : null}
      </div>

      {notice ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">{notice}</p> : null}

      {error ? (
        <Card role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-danger">{error}</p><Button variant="outline" onClick={() => setTick((t) => t + 1)}>Try again</Button></Card>
      ) : !members ? (
        <div className="grid gap-3 lg:grid-cols-2" aria-busy="true"><Skeleton className="h-24 rounded-card" /><Skeleton className="h-24 rounded-card" /></div>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {members.map((m) => (
            <li key={m.userId}>
              <button type="button" onClick={() => setOpenId(m.userId)} className="tap flex w-full items-center gap-3 rounded-card border border-border bg-card p-4 text-left hover:bg-muted/40">
                <Avatar seed={m.email} size={44} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-semibold">{m.fullName ?? m.email}</span>
                    {m.userId === me ? <Badge tone="info">You</Badge> : null}
                  </span>
                  <span className="block truncate text-sm text-muted-foreground">{m.email}</span>
                  <span className="mt-1.5 flex flex-wrap gap-1.5">
                    {m.isSuper ? <Badge tone="purple"><ShieldCheck className="mr-1 size-3" aria-hidden="true" />Super admin</Badge> : <Badge tone="neutral">{m.scopes.length} of {total} scopes</Badge>}
                    {!m.active ? <Badge tone="warning">Switched off</Badge> : null}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="sr-only">{canManage ? 'Open to edit' : 'Open to view'}</span>
              </button>
            </li>
          ))}
          {!members.length ? <li className="text-sm text-muted-foreground">No teammates yet.</li> : null}
        </ul>
      )}
      {members ? <p className="text-xs text-muted-foreground">{plural(members.length, 'admin')} in total.</p> : null}

      <MemberSheet
        member={open}
        onClose={() => setOpenId(null)}
        onSaved={(m) => { setMembers((l) => l?.map((x) => (x.userId === m.userId ? m : x)) ?? l); setOpenId(null); setNotice(`${m.fullName ?? m.email} updated.`); }}
        onRemoved={(id) => { setMembers((l) => l?.filter((x) => x.userId !== id) ?? l); setOpenId(null); setNotice('Admin role removed.'); }}
      />
      <AddMemberSheet open={adding} onClose={() => setAdding(false)} onAdded={(m) => { setMembers((l) => (l ? [...l, m] : [m])); setAdding(false); setNotice(`${m.fullName ?? m.email} is now an admin.`); }} />
    </div>
  );
}
