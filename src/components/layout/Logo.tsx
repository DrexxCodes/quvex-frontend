import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/cn';

/**
 * The supplied logo files have a white background. mix-blend-multiply hides it on light surfaces,
 * and in dark mode the logo sits on a white tile. Swap in transparent SVGs later and drop both tricks.
 */
export function Logo({ variant = 'wordmark', className, href = '/' }: { variant?: 'wordmark' | 'mark'; className?: string; href?: string | null }) {
  const img =
    variant === 'mark' ? (
      <Image src="/brand/quvex-mark.jpg" alt="Quvex" width={64} height={64} priority className="size-9 object-contain" />
    ) : (
      <Image src="/brand/quvex-wordmark.jpg" alt="Quvex" width={158} height={67} priority className="h-8 w-auto object-contain" />
    );
  const wrapper = cn('inline-flex items-center mix-blend-multiply dark:rounded-lg dark:bg-white dark:px-2 dark:py-0.5 dark:mix-blend-normal', className);
  if (href === null) return <span className={wrapper}>{img}</span>;
  return (
    <Link href={href} aria-label="Quvex home" className={wrapper}>
      {img}
    </Link>
  );
}
