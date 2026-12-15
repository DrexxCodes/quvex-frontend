'use client';

import { ArrowDownRight, ArrowUpRight, ImageOff, Minus, Plus, WifiOff } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { BarsChart, ChartCard, DonutChart, RadialMeter, TrendChart, colorAt } from '@/components/charts';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { DatePicker } from '@/components/ui/DatePicker';
import { Skeleton } from '@/components/ui/Skeleton';
import { AlertsCard } from '@/features/inventory';
import { ORDER_STATUS, errorText, useAuthedApi } from '@/features/orders';
import { EscrowCard } from '@/features/wallet';
import { cn } from '@/lib/cn';
import { formatDate, formatNaira, lagosDay, plural } from '@/lib/format';
import { sellerAnalyticsApi } from '../api';
import { RANGE_PRESETS } from '../constants';
import { clampRange, lastDays, matchPreset } from '../lib/range';
import { percentChange, percentOf } from '../lib/stats';
import type { Overview } from '../types';

const compact = (kobo: number): string => {
  const n = kobo / 100;
  if (n >= 1_000_000) return `₦${+(n / 1_000_000).toFixed(1)}m`;
  if (n >= 1_000) return `₦${+(n / 1_000).toFixed(1)}k`;
  return `₦${Math.round(n)}`;
};
const dayLabel = (d: string): string => formatDate(`${d}T12:00:00Z`, { day: 'numeric', month: 'short' });

function Delta({ current, previous }: { current: number; previous: number }) {
  const pct = percentChange(current, previous);
  if (pct === null) return <span className="text-xs text-muted-foreground">{current > 0 ? 'New this period' : 'No change'}</span>;
  const Icon = pct > 0 ? ArrowUpRight : pct < 0 ? ArrowDownRight : Minus;
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-xs font-medium', pct > 0 ? 'text-success' : pct < 0 ? 'text-danger' : 'text-muted-foreground')}>
      <Icon className="size-3.5" aria-hidden="true" />
      {pct > 0 ? '+' : ''}{pct}% <span className="font-normal text-muted-foreground">vs before</span>
    </span>
  );
}

function Kpi({ label, value, delta }: { label: string; value: string; delta: ReactNode }) {
  return (
    <Card className="space-y-1.5 p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-xl font-bold tabular-nums sm:text-2xl">{value}</p>
      {delta}
    </Card>
  );
}

function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading your sales">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[104px]" />)}</div>
      <Skeleton className="h-72" />
      <div className="grid gap-4 lg:grid-cols-2"><Skeleton className="h-64" /><Skeleton className="h-64" /></div>
    </div>
  );
}

export function SellerDashboard({ storeName, children }: { storeName: string; children?: ReactNode }) {
  const { run, signedIn } = useAuthedApi();
  const today = lagosDay(new Date());
  const [range, setRange] = useState(() => lastDays(30, today));
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const loadedFor = data ? `${data.range.from}|${data.range.to}` : null;
  const loading = !error && loadedFor !== `${range.from}|${range.to}`;

  useEffect(() => {
    if (!signedIn) return;
    const ctl = new AbortController();
    run((t) => sellerAnalyticsApi.overview(t, range, ctl.signal))
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((e) => !ctl.signal.aborted && setError(errorText(e)));
    return () => ctl.abort();
  }, [signedIn, run, range, attempt]);

  const preset = matchPreset(range, RANGE_PRESETS, today);
  const pick = (r: { from: string; to: string }) => {
    setError(null);
    setRange(clampRange(r, today));
  };

  const t = data?.totals;
  const p = data?.previous;
  const feeShare = t ? percentOf(t.feesKobo, t.grossKobo) : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Your store</p>
          <h1 className="text-2xl font-bold tracking-tight">{storeName}</h1>
        </div>
        <Link href="/dashboard/products/new" data-tour="add-product" className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90"><Plus className="size-4" aria-hidden="true" />Add product</Link>
      </header>

      <Card data-tour="sales-range" className="flex flex-wrap items-end gap-3 p-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Date range">
          {RANGE_PRESETS.map((r) => <Chip key={r.key} selected={preset === r.key} onClick={() => pick(lastDays(r.days, today))}>{r.label}</Chip>)}
        </div>
        <div className="flex flex-wrap items-end gap-3 sm:ml-auto">
          <div className="w-40"><DatePicker label="From" value={range.from} max={range.to} onChange={(d) => pick({ from: d, to: range.to })} /></div>
          <div className="w-40"><DatePicker label="To" value={range.to} min={range.from} max={today} onChange={(d) => pick({ from: range.from, to: d })} /></div>
        </div>
      </Card>

      {error ? (
        <Card role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
          <WifiOff className="size-7 text-muted-foreground" aria-hidden="true" />
          <p className="font-semibold">Could not load your sales</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={() => { setError(null); setAttempt((a) => a + 1); }}>Try again</Button>
        </Card>
      ) : !data ? (
        <Loading />
      ) : (
        <div className={cn('space-y-4 transition-opacity', loading && 'opacity-60')} aria-busy={loading}>
          <section aria-label="Summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label="Net earnings" value={formatNaira(t!.netKobo)} delta={<Delta current={t!.netKobo} previous={p!.netKobo} />} />
            <Kpi label="Orders" value={String(t!.orders)} delta={<Delta current={t!.orders} previous={p!.orders} />} />
            <Kpi label="Items sold" value={String(t!.itemsSold)} delta={<Delta current={t!.itemsSold} previous={p!.itemsSold} />} />
            <Kpi label="Average order" value={formatNaira(t!.averageOrderKobo)} delta={<Delta current={t!.averageOrderKobo} previous={p!.averageOrderKobo} />} />
          </section>

          <EscrowCard escrow={data.escrow} />

          <ChartCard
            title="Sales"
            subtitle={`${dayLabel(data.range.from)} to ${dayLabel(data.range.to)} · ${plural(data.range.days, 'day')}`}
            table={{ caption: 'Sales per day', head: ['Day', 'Gross', 'Net'], rows: data.series.map((s) => [s.day, formatNaira(s.grossKobo), formatNaira(s.netKobo)]) }}
          >
            <TrendChart data={data.series as unknown as Array<Record<string, number | string>>} xKey="day" series={[{ key: 'grossKobo', label: 'Gross sales', color: colorAt(0) }, { key: 'netKobo', label: 'Net earnings', color: colorAt(1) }]} format={(v) => formatNaira(v)} axisFormat={compact} xLabel={dayLabel} />
          </ChartCard>

          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Orders per day" table={{ caption: 'Orders per day', head: ['Day', 'Orders'], rows: data.series.map((s) => [s.day, s.orders]) }}>
              <BarsChart data={data.series as unknown as Array<Record<string, number | string>>} xKey="day" valueKey="orders" label="Orders" color={colorAt(0)} format={(v) => String(v)} xLabel={dayLabel} />
            </ChartCard>

            <ChartCard title="Order status" subtitle="Orders placed in this period" table={{ caption: 'Orders by status', head: ['Status', 'Orders'], rows: data.orderStatus.map((s) => [s.status, s.count]) }}>
              {data.orderStatus.length ? (
                <DonutChart slices={data.orderStatus.map((s) => ({ name: ORDER_STATUS[s.status as keyof typeof ORDER_STATUS]?.label ?? s.status, value: s.count }))} format={(v) => String(v)} center={data.orderStatus.reduce((n, s) => n + s.count, 0)} valueLabel="Orders" />
              ) : <p className="py-8 text-center text-sm text-muted-foreground">No orders in this period.</p>}
            </ChartCard>

            <ChartCard title="Sales by category" table={{ caption: 'Revenue by category', head: ['Category', 'Revenue', 'Share'], rows: data.categories.map((c) => [c.name, formatNaira(c.revenueKobo), `${Math.round(c.share * 100)}%`]) }}>
              {data.categories.length ? <DonutChart slices={data.categories.map((c) => ({ name: c.name, value: c.revenueKobo }))} format={compact} center={compact(data.categories.reduce((n, c) => n + c.revenueKobo, 0))} /> : <p className="py-8 text-center text-sm text-muted-foreground">No sales in this period.</p>}
            </ChartCard>

            <ChartCard title="Where the money goes" subtitle="Quvex fee as a share of sales" table={{ caption: 'Fees and earnings', head: ['Measure', 'Amount'], rows: [['Gross sales', formatNaira(t!.grossKobo)], ['Quvex fees', formatNaira(t!.feesKobo)], ['Refunds', formatNaira(t!.refundsKobo)], ['Net earnings', formatNaira(t!.netKobo)]] }}>
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <RadialMeter percent={feeShare} color={colorAt(2)} center={`${feeShare}%`} caption="of sales taken as fees" />
                <dl className="w-full flex-1 space-y-2 text-sm">
                  {[['Gross sales', t!.grossKobo], ['Quvex fees', t!.feesKobo], ['Refunds', t!.refundsKobo], ['Net earnings', t!.netKobo]].map(([k, v]) => (
                    <div key={k as string} className="flex justify-between gap-3"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium tabular-nums">{formatNaira(v as number)}</dd></div>
                  ))}
                </dl>
              </div>
            </ChartCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="space-y-3 p-4 sm:p-5">
              <h2 className="font-semibold">Top products</h2>
              {data.topProducts.length ? (
                <ol className="divide-y divide-border/60">
                  {data.topProducts.map((tp, i) => (
                    <li key={tp.productId ?? `${tp.title}-${i}`} className="flex items-center gap-3 py-2.5">
                      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary-soft">{tp.coverUrl ? <Image src={tp.coverUrl} alt="" fill sizes="40px" className="object-cover" /> : <ImageOff className="size-4 text-muted-foreground" aria-hidden="true" />}</span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{tp.title}</span><span className="text-xs text-muted-foreground">{plural(tp.units, 'unit')}</span></span>
                      <span className="text-sm font-semibold tabular-nums">{formatNaira(tp.revenueKobo)}</span>
                    </li>
                  ))}
                </ol>
              ) : <p className="text-sm text-muted-foreground">Sales will rank your products here.</p>}
            </Card>
            <AlertsCard />
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
