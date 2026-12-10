'use client';

import { ShoppingCart } from 'lucide-react';
import { useCart } from '../CartProvider';

/** Header cart button with the item count. Opens the cart sheet. */
export function CartButton() {
  const { count, ready, openSheet } = useCart();
  return (
    <button
      type="button"
      onClick={openSheet}
      aria-label={ready && count ? `Cart, ${count} ${count === 1 ? 'item' : 'items'}` : 'Cart'}
      className="tap relative grid size-11 place-items-center rounded-full text-foreground transition-colors hover:bg-muted"
    >
      <ShoppingCart className="size-5" aria-hidden="true" />
      {ready && count > 0 ? (
        <span aria-hidden="true" className="absolute right-1 top-1 grid min-w-[1.15rem] place-items-center rounded-full bg-primary px-1 text-[10px] font-bold leading-[1.15rem] text-primary-foreground">{count > 99 ? '99+' : count}</span>
      ) : null}
    </button>
  );
}
