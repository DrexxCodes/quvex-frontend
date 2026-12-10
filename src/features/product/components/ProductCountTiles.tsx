'use client';

import { AlertTriangle, FileText, PackageCheck, PackageX } from 'lucide-react';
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
  { key: 'lowStock', label: 'Low stock', icon: AlertTriangle, href: '/dashboard/inventory' },
  { key: 'sold_out', label: 'Sold out', icon: PackageX, href: '/dashboard/inventory' },
] as const;

/** Store counts for the dashboard, each linking to where to act on it. */
export function ProductCountTiles() {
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
    <section aria-label="Your products" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {TILES.map((t) => (
        <Link key={t.key} href={t.href} className="block">
          <Card className="space-y-3 p-4 transition-shadow hover:shadow-md">
            <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary-soft-foreground"><t.icon className="size-5" aria-hidden="true" /></span>
            {counts ? <p className="text-2xl font-bold">{counts[t.key]}</p> : failed ? <p className="text-2xl font-bold">—</p> : <Skeleton className="h-8 w-12" />}
            <p className="text-sm text-muted-foreground">{t.label}</p>
          </Card>
        </Link>
      ))}
    </section>
  );
}
