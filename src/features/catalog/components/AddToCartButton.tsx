'use client';

import { Check, Plus, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/sheet';
import { useCart } from '@/features/cart';
import { cn } from '@/lib/cn';

const base = 'tap grid shrink-0 place-items-center rounded-full transition-colors focus-visible:outline-offset-2';

/**
 * Round add button for a product tile on a store page. A basket holds one store's items, so adding from a different store asks
 * first. When the product needs an option picked (size, colour...) it links to the product page instead, where it is bought with Buy now.
 */
export function AddToCartButton({ productId, title, inStock, needsOptions, sellerKey, storeName }: { productId: string; title: string; inStock: boolean; needsOptions: boolean; sellerKey: string; storeName: string }) {
  const { add, replaceAll, sellerKey: basketOf } = useCart();
  const [added, setAdded] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const flash = () => {
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  };

  if (needsOptions) {
    return (
      <Link href={`/product/${productId}`} aria-label={`Choose options for ${title}`} title="Choose options" className={cn(base, 'bg-primary-soft text-primary-soft-foreground hover:brightness-95')}>
        <SlidersHorizontal className="size-4" aria-hidden="true" />
      </Link>
    );
  }

  const line = { productId, quantity: 1, valueIds: [] as string[] };
  return (
    <>
      <button
        type="button"
        disabled={!inStock}
        aria-label={added ? `${title} added to basket` : `Add ${title} to basket`}
        title={inStock ? 'Add to basket' : 'Sold out'}
        onClick={() => {
          if (add(line, { sellerKey }) === 'other_store') setConfirm(true);
          else flash();
        }}
        className={cn(base, 'bg-primary text-primary-foreground hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-40')}
      >
        {added ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
      </button>
      <Sheet
        open={confirm}
        onOpenChange={setConfirm}
        title="Start a new basket?"
        size="sm"
        footer={
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => setConfirm(false)}>Keep my basket</Button>
            <Button
              onClick={() => {
                replaceAll([line], sellerKey);
                setConfirm(false);
                flash();
              }}
            >
              Start new
            </Button>
          </div>
        }
      >
        <p className="text-sm text-muted-foreground">
          A basket holds items from one store, because each seller delivers or hands over their own orders.
          {basketOf ? ' Your current basket will be emptied' : ' Your current basket will be replaced'} if you start a new one with {storeName}.
        </p>
      </Sheet>
    </>
  );
}
