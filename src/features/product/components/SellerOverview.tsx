'use client';

import { AlertTriangle, CircleDot, FileText, PackageCheck, PackageX, Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { productApi } from '../api';
import { useSellerApi } from '../hooks/use-seller-api';
import type { ProductCounts } from '../types';

const TILES = [
  { key: 'active', label: 'Active', icon: PackageCheck, href: '/dashboard/products' },
  { key: 'draft', label: 'Drafts', icon: FileText, href: '/dashboard/products' },
  { key: 'lowStock', label: 'Low stock', icon: AlertTriangle, href: '/dashboard/products' },
  { key: 'sold_out', label: 'Sold out', icon: PackageX, href: '/dashboard/products' },
] as const;

/** Seller home for now: store counts from the product list. Sales charts arrive with orders (Stage 7). */
export function SellerOverview({ storeName }: { storeName: string }) {
  const { run, signedIn } = useSellerApi();
  const [counts, setCounts] = useState<ProductCounts | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!signedIn) return;
    run((t) => productApi.list(t, 'limit=1'))
      .then((p) => setCounts(p.counts))
      .catch(() => setFailed(true));
  }, [signedIn, run]);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Card className="flex flex-wrap items-center justify-between gap-4 rounded-hero bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white sm:p-8">
        <div>
          <p className="text-sm opacity-80">Your store</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{storeName}</h1>
          <p className="mt-1 text-sm opacity-90">Add products, save drafts, publish when ready.</p>
        </div>
        <Link href="/dashboard/products/new" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-emerald-800">
          <Plus className="size-4" aria-hidden="true" /> Add product
        </Link>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {TILES.map((t) => (
          <Link key={t.key} href={t.href} className="block">
            <Card className="space-y-3 p-4 transition-shadow hover:shadow-md">
              <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary-soft-foreground">
                <t.icon className="size-5" aria-hidden="true" />
              </span>
              {counts ? <p className="text-2xl font-bold">{counts[t.key]}</p> : failed ? <p className="text-2xl font-bold">—</p> : <Skeleton className="h-8 w-12" />}
              <p className="text-sm text-muted-foreground">{t.label}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="flex items-center gap-3 text-sm text-muted-foreground">
        <CircleDot className="size-4 shrink-0 text-primary" aria-hidden="true" />
        Orders, wallet and sales charts appear here as those stages ship.
      </Card>
    </div>
  );
}
