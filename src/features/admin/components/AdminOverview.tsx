'use client';

import { BadgeDollarSign, ClipboardCheck, CreditCard, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatNaira, plural } from '@/lib/format';
import { adminApi } from '../api';
import { errorText, useAdminApi } from '../hooks/use-admin-api';
import type { AdminSummary } from '../types';

/** Admin home: what needs attention and how the platform is set up. Money and growth charts arrive with later stages. */
export function AdminOverview() {
  const { run, signedIn } = useAdminApi();
  const [s, setS] = useState<AdminSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    run((t) => adminApi.summary(t))
      .then(setS)
      .catch((e) => setError(errorText(e)));
  }, [signedIn, run]);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Card className="rounded-hero bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white sm:p-8">
        <p className="text-sm opacity-80">Admin</p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{s ? (s.pendingProducts ? `${plural(s.pendingProducts, 'product')} to review` : 'Nothing waiting for you') : 'Platform overview'}</h1>
        <p className="mt-1 text-sm opacity-90">Review listings, connect Paystack and set the platform rules.</p>
      </Card>

      {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {!s && !error ? (
          [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32 rounded-panel" />)
        ) : s ? (
          <>
            <Tile href="/admin/approvals" icon={ClipboardCheck} label="Approvals" value={String(s.pendingProducts)} note={s.settings.approvalRequiredProducts ? 'Products need approval' : 'Approval is off: products go live at once'} badge={s.pendingProducts ? <Badge tone="warning">Needs review</Badge> : <Badge tone="success">Clear</Badge>} />
            <Tile href="/admin/settings" icon={CreditCard} label="Paystack" value={s.paystack.configured ? (s.paystack.mode === 'live' ? 'Live' : 'Test') : 'Not set'} note={s.paystack.configured ? 'Keys saved and verified' : 'Add your keys to take payments'} badge={s.paystack.configured ? <Badge tone={s.paystack.mode === 'live' ? 'success' : 'warning'}>{s.paystack.mode === 'live' ? 'Live mode' : 'Test mode'}</Badge> : <Badge tone="danger">Not connected</Badge>} />
            <Tile href="/admin/settings" icon={BadgeDollarSign} label="Upload fee" value={s.settings.uploadPaymentEnabled ? formatNaira(s.settings.uploadPaymentAmountKobo) : 'Off'} note={s.settings.uploadPaymentEnabled ? 'Charged once per listing' : 'Sellers publish for free'} />
            <Tile href="/admin/settings" icon={ShieldCheck} label="Platform fee" value={`${s.settings.feePercentBps / 100}%`} note={`Funds held ${plural(s.settings.holdPeriodDays, 'day')} before withdrawal`} />
          </>
        ) : null}
      </div>
    </div>
  );
}

function Tile({ href, icon: Icon, label, value, note, badge }: { href: string; icon: typeof ClipboardCheck; label: string; value: string; note: string; badge?: React.ReactNode }) {
  return (
    <Link href={href} className="block rounded-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Card className="h-full space-y-3 transition-shadow hover:shadow-lg">
        <div className="flex items-center justify-between">
          <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary-soft-foreground"><Icon className="size-5" aria-hidden="true" /></span>
          {badge}
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold tabular-nums">{value}</p>
          <p className="text-sm text-muted-foreground">{note}</p>
        </div>
      </Card>
    </Link>
  );
}
