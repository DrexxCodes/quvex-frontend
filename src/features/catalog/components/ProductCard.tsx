import { ImageOff } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Avatar } from '@/components/avatars';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';
import { formatNaira } from '@/lib/format';
import type { ProductCardData } from '../types';
import { AddToCartButton } from './AddToCartButton';

/** Badges sit on a photo, so they get a solid card-coloured background in both themes (the soft tints are see-through and wash out on dark photos). */
const OVERLAY = 'bg-card text-foreground shadow-sm ring-1 ring-border';

/** Storefront tile. Sold out is a labelled badge, never colour alone. */
/** `canAdd` shows the basket button. Only a store page sets it: elsewhere a product is bought with Buy now. */
export function ProductCard({ product, priority = false, canAdd = false }: { product: ProductCardData; priority?: boolean; canAdd?: boolean }) {
  const { seller } = product;
  const onSale = product.compareAtPriceKobo !== null && product.compareAtPriceKobo > product.priceKobo;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-border/60 bg-card p-2 shadow-card">
      <Link href={`/product/${product.id}`} className="flex flex-1 flex-col focus-visible:outline-offset-[-2px]">
        <span className="relative block aspect-square overflow-hidden rounded-[1.1rem] bg-primary-soft">
          {product.coverUrl ? (
            <Image
              src={product.coverUrl}
              alt=""
              fill
              sizes="(min-width:1280px) 20vw, (min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw"
              priority={priority}
              className={`object-cover transition-transform duration-300 group-hover:scale-105 ${product.inStock ? '' : 'opacity-60'}`}
            />
          ) : (
            <span className="grid size-full place-items-center text-muted-foreground">
              <ImageOff className="size-8" aria-hidden="true" />
            </span>
          )}
          <span className="absolute left-2 top-2 flex flex-wrap gap-1">
            {!product.inStock ? <Badge tone="neutral" className={OVERLAY}>Sold out</Badge> : null}
            {product.condition !== 'new' ? <Badge tone="info" className={cn(OVERLAY, 'capitalize text-info')}>{product.condition}</Badge> : null}
          </span>
        </span>
        <span className="flex flex-1 flex-col gap-1 px-2 pb-2 pt-3">
          <h3 className="line-clamp-2 text-sm font-medium leading-snug">{product.title}</h3>
          <span className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
            <span className="text-base font-semibold tracking-tight">{formatNaira(product.priceKobo)}</span>
            {onSale ? <s className="text-xs text-muted-foreground">{formatNaira(product.compareAtPriceKobo!)}</s> : null}
          </span>
        </span>
      </Link>
      <div className="mt-1 flex items-center gap-2">
        <Link href={`/seller/@${seller.username}`} className="tap flex min-w-0 flex-1 items-center gap-2 rounded-full bg-soft px-2 text-xs text-muted-foreground hover:text-foreground">
          <Avatar seed={seller.username} kind="seller" src={seller.logoUrl} size={20} />
          <span className="truncate">{seller.storeName}</span>
        </Link>
        {canAdd ? <AddToCartButton productId={product.id} title={product.title} inStock={product.inStock} needsOptions={product.needsOptions} sellerKey={seller.username} storeName={seller.storeName} /> : null}
      </div>
    </article>
  );
}
