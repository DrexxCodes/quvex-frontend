'use client';

import { Check, ShoppingCart, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/features/cart';
import { cn } from '@/lib/cn';

const base = 'tap grid shrink-0 place-items-center rounded-full transition-colors focus-visible:outline-offset-2';

/**
 * Round cart button for a product tile. One tap adds one of the product. When the product needs an option picked first
 * (size, colour...) it becomes a link to the product page instead, so nobody buys the wrong thing by accident.
 */
export function AddToCartButton({ productId, title, inStock, needsOptions }: { productId: string; title: string; inStock: boolean; needsOptions: boolean }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (needsOptions) {
    return (
      <Link href={`/product/${productId}`} aria-label={`Choose options for ${title}`} title="Choose options" className={cn(base, 'bg-primary-soft text-primary-soft-foreground hover:brightness-95')}>
        <SlidersHorizontal className="size-4" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={!inStock}
      aria-label={added ? `${title} added to cart` : `Add ${title} to cart`}
      title={inStock ? 'Add to cart' : 'Sold out'}
      onClick={() => {
        add({ productId, quantity: 1, valueIds: [] });
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1600);
      }}
      className={cn(base, 'bg-primary text-primary-foreground hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-40')}
    >
      {added ? <Check className="size-4" aria-hidden="true" /> : <ShoppingCart className="size-4" aria-hidden="true" />}
    </button>
  );
}
