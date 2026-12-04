'use client';

import { AlertTriangle, MoreHorizontal, Package, Plus, Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ApiError } from '@/lib/api';
import { Sheet } from '@/components/sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { useInView } from '@/hooks/use-in-view';
import { formatDate, formatNaira, plural } from '@/lib/format';
import { LIST_TABS, STATUS_LABEL, STATUS_TONE, UNTITLED } from '../constants';
import type { ListTab } from '../constants';
import { errorText } from '../hooks/use-seller-api';
import { useProductList } from '../hooks/use-product-list';
import type { ProductListItem, StatusAction } from '../types';

type Act = StatusAction | 'delete' | 'duplicate';

function price(p: ProductListItem) {
  if (p.priceKobo === null) return '—';
  return p.priceMaxKobo !== null && p.priceMaxKobo !== p.priceKobo ? `${formatNaira(p.priceKobo)} – ${formatNaira(p.priceMaxKobo)}` : formatNaira(p.priceKobo);
}

function stock(p: ProductListItem) {
  if (!p.trackQuantity) return <span className="text-muted-foreground">Not tracked</span>;
  return (
    <span className={p.lowStock ? 'inline-flex items-center gap-1 font-medium text-warning' : ''}>
      {p.lowStock ? <AlertTriangle className="size-3.5" aria-hidden="true" /> : null}
      {p.stockQuantity ?? 0} in stock
    </span>
  );
}

function Thumb({ p, size }: { p: ProductListItem; size: number }) {
  return (
    <span className="relative grid shrink-0 place-items-center overflow-hidden rounded-xl bg-muted text-muted-foreground" style={{ width: size, height: size }}>
      {p.coverUrl ? <Image src={p.coverUrl} alt="" fill sizes={`${size}px`} className="object-cover" /> : <Package className="size-5" aria-hidden="true" />}
    </span>
  );
}

const name = (p: ProductListItem) => (p.title === UNTITLED ? 'Untitled draft' : p.title);

/** Actions that make sense for each status. Matches the backend transition table. */
function actionsFor(p: ProductListItem): Array<{ act: Act; label: string; danger?: boolean }> {
  const a: Array<{ act: Act; label: string; danger?: boolean }> = [];
  if (p.status === 'draft' || p.status === 'rejected') a.push({ act: 'publish', label: 'Publish' });
  if (p.status === 'active') a.push({ act: 'pause', label: 'Pause' }, { act: 'mark_sold', label: 'Mark as sold out' });
  if (p.status === 'paused') a.push({ act: 'publish', label: 'Resume' });
  if (p.status === 'sold_out') a.push({ act: 'publish', label: 'Back in stock' });
  a.push({ act: 'duplicate', label: 'Duplicate' });
  if (p.status === 'archived') a.push({ act: 'restore', label: 'Restore' });
  else a.push({ act: 'archive', label: 'Archive' });
  if (p.status === 'draft') a.push({ act: 'delete', label: 'Delete draft', danger: true });
  return a;
}

export function ProductList({ published, submitted }: { published?: boolean; submitted?: boolean }) {
  const router = useRouter();
  const [tab, setTab] = useState<ListTab>('all');
  const [q, setQ] = useState('');
  const list = useProductList(tab, q);
  const [row, setRow] = useState<ProductListItem | null>(null);
  const [confirm, setConfirm] = useState<{ p: ProductListItem; act: Act } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore);

  async function run(p: ProductListItem, act: Act) {
    setBusy(true);
    setErr(null);
    try {
      await list.act(p.id, act);
      setRow(null);
      setConfirm(null);
    } catch (e) {
      // The upload fee is paid on the edit page, where the Paystack checkout and the return trip live.
      if (act === 'publish' && e instanceof ApiError && e.code === 'PAYMENT_REQUIRED') router.push(`/dashboard/products/${p.id}/edit`);
      else setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const pick = (p: ProductListItem, act: Act) => {
    if (act === 'delete' || act === 'archive') setConfirm({ p, act });
    else void run(p, act);
  };

  const empty = !list.loading && !list.error && list.items.length === 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">{plural(list.counts.all, 'product')} in your store</p>
        </div>
        <Link href="/dashboard/products/new" className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-card hover:bg-primary-hover">
          <Plus className="size-4" aria-hidden="true" /> Add product
        </Link>
      </div>

      {published ? <p role="status" className="rounded-card bg-success-soft px-4 py-3 text-sm text-success">Published. Your product is live.</p> : null}
      {submitted ? <p role="status" className="rounded-card bg-info-soft px-4 py-3 text-sm text-info">Submitted for review. It goes live as soon as an admin approves it.</p> : null}

      <Card className="space-y-4 p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input aria-label="Search your products" type="search" placeholder="Search by name" className="rounded-full pl-10" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by status">
          {LIST_TABS.map((t) => {
            const n = t.key === 'all' ? list.counts.all : t.key === 'low' ? list.counts.lowStock : list.counts[t.key];
            return (
              <Chip key={t.key} selected={tab === t.key} onClick={() => setTab(t.key)}>
                {t.label}
                <span className="ml-1.5 opacity-70">{n}</span>
              </Chip>
            );
          })}
        </div>

        {list.error ? (
          <div role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">
            {list.error} <button className="underline" onClick={() => void list.refresh()}>Try again</button>
          </div>
        ) : null}

        {list.loading ? (
          <div className="space-y-2" aria-busy="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-2xl" />
            ))}
          </div>
        ) : empty ? (
          <div className="grid place-items-center gap-3 py-12 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground">
              <Package className="size-6" aria-hidden="true" />
            </span>
            <p className="font-medium">{q || tab !== 'all' ? 'Nothing matches' : 'No products yet'}</p>
            <p className="max-w-xs text-sm text-muted-foreground">{q || tab !== 'all' ? 'Try another tab or search.' : 'Add your first product. You can save it as a draft and finish later.'}</p>
            {!q && tab === 'all' ? (
              <Link href="/dashboard/products/new" className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground">
                Add product
              </Link>
            ) : null}
          </div>
        ) : (
          <>
            {/* table from 768px up */}
            <table className="hidden w-full text-left text-sm md:table">
              <thead className="text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="pb-2 font-medium">Product</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Price</th>
                  <th className="pb-2 font-medium">Stock</th>
                  <th className="pb-2 font-medium">Updated</th>
                  <th className="pb-2"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {list.items.map((p) => (
                  <tr key={p.id} className="border-t border-border/60">
                    <td className="py-3 pr-3">
                      <Link href={`/dashboard/products/${p.id}/edit`} className="flex items-center gap-3 hover:underline">
                        <Thumb p={p} size={48} />
                        <span>
                          <span className="block font-medium">{name(p)}</span>
                          <span className="block text-xs text-muted-foreground">
                            {p.categoryName ?? 'No category'}
                            {p.variationCount ? ` · ${plural(p.variationCount, 'variation')}` : ''}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="py-3 pr-3"><Badge tone={STATUS_TONE[p.status]}>{STATUS_LABEL[p.status]}</Badge></td>
                    <td className="py-3 pr-3 font-medium">{price(p)}</td>
                    <td className="py-3 pr-3">{stock(p)}</td>
                    <td className="py-3 pr-3 text-muted-foreground">{formatDate(p.updatedAt)}</td>
                    <td className="py-3 text-right">
                      <Button variant="ghost" size="icon" aria-label={`Actions for ${name(p)}`} onClick={() => setRow(p)}>
                        <MoreHorizontal className="size-5" aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* cards below 768px */}
            <ul className="space-y-2 md:hidden">
              {list.items.map((p) => (
                <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-soft p-3">
                  <Link href={`/dashboard/products/${p.id}/edit`} className="flex min-w-0 grow items-center gap-3">
                    <Thumb p={p} size={56} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{name(p)}</span>
                      <span className="block text-sm">{price(p)}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <Badge tone={STATUS_TONE[p.status]}>{STATUS_LABEL[p.status]}</Badge>
                        {stock(p)}
                      </span>
                    </span>
                  </Link>
                  <Button variant="ghost" size="icon" aria-label={`Actions for ${name(p)}`} onClick={() => setRow(p)}>
                    <MoreHorizontal className="size-5" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
            <div ref={sentinel} aria-hidden="true" />
            {list.more ? <Skeleton className="h-16 w-full rounded-2xl" /> : null}
          </>
        )}
      </Card>

      <Sheet open={Boolean(row)} onOpenChange={(o) => { if (!o) { setRow(null); setErr(null); } }} title={row ? name(row) : 'Product'} size="sm">
        {row ? (
          <div className="space-y-2">
            <Link href={`/dashboard/products/${row.id}/edit`} className="flex h-12 items-center rounded-2xl bg-muted px-4 font-medium">
              Edit
            </Link>
            {actionsFor(row).map((a) => (
              <button key={a.act + a.label} type="button" disabled={busy} onClick={() => pick(row, a.act)} className={`flex h-12 w-full items-center rounded-2xl px-4 text-left font-medium disabled:opacity-50 ${a.danger ? 'bg-danger-soft text-danger' : 'bg-muted'}`}>
                {a.label}
              </button>
            ))}
            {err ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{err}</p> : null}
          </div>
        ) : null}
      </Sheet>

      <Sheet open={Boolean(confirm)} onOpenChange={(o) => { if (!o) { setConfirm(null); setErr(null); } }} title={confirm?.act === 'delete' ? 'Delete this draft?' : 'Archive this product?'} size="sm">
        {confirm ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {confirm.act === 'delete' ? `"${name(confirm.p)}" and its photos will be removed. This cannot be undone.` : `"${name(confirm.p)}" will be hidden from shoppers. You can restore it any time.`}
            </p>
            {err ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{err}</p> : null}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => setConfirm(null)} disabled={busy}>Keep it</Button>
              <Button variant={confirm.act === 'delete' ? 'danger' : 'primary'} loading={busy} onClick={() => void run(confirm.p, confirm.act)}>
                {confirm.act === 'delete' ? 'Delete' : 'Archive'}
              </Button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
