'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { ApiError } from '@/lib/api';
import { productApi } from '../api';
import { errorText, useSellerApi } from '../hooks/use-seller-api';
import type { SellerProduct } from '../types';
import { ProductForm } from './ProductForm';

/** Loads the seller's product in the browser (the API needs their token), then shows the form. */
export function EditProduct({ id, storeStatus, blockPublishing, returnReference = null }: { id: string; storeStatus: string | null; blockPublishing: boolean; returnReference?: string | null }) {
  const { run, signedIn } = useSellerApi();
  const [product, setProduct] = useState<SellerProduct | null>(null);
  const [error, setError] = useState<{ missing: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    run((t) => productApi.get(t, id))
      .then(setProduct)
      .catch((e) => setError({ missing: e instanceof ApiError && e.status === 404, text: errorText(e) }));
  }, [signedIn, run, id]);

  if (error) {
    return (
      <Card className="mx-auto max-w-md space-y-3 py-10 text-center">
        <p className="font-medium">{error.missing ? 'Product not found' : 'Could not load this product'}</p>
        <p className="text-sm text-muted-foreground">{error.missing ? 'It may have been deleted.' : error.text}</p>
        <Link href="/dashboard/products" className="text-sm font-medium text-primary underline">Back to products</Link>
      </Card>
    );
  }
  if (!product) {
    return (
      <div className="mx-auto max-w-6xl space-y-4" aria-busy="true">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full rounded-panel" />
      </div>
    );
  }
  return <ProductForm initial={product} storeStatus={storeStatus} blockPublishing={blockPublishing} returnReference={returnReference} />;
}
