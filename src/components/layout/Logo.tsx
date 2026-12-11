import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/cn';

interface LogoProps {
  variant?: 'wordmark' | 'mark';
  /** `auto` follows the theme (navy on light, white on dark). `light` forces white ink for photo and dark backgrounds. */
  tone?: 'auto' | 'light';
  className?: string;
  /** Pass null to render without a link. */
  href?: string | null;
  /** Extra classes for the image itself (for example `h-6` to shrink the mark). */
  imgClassName?: string;
}

const SRC = {
  wordmark: { dark: '/brand/quvex-wordmark.png', light: '/brand/quvex-wordmark-light.png', w: 1356, h: 359, cls: 'h-8' },
  mark: { dark: '/brand/quvex-mark.png', light: '/brand/quvex-mark-light.png', w: 722, h: 690, cls: 'h-9' },
} as const;

export function Logo({ variant = 'wordmark', tone = 'auto', className, href = '/', imgClassName }: LogoProps) {
  const s = SRC[variant];
  const img = (src: string, extra?: string) => (
    <Image src={src} alt="" width={s.w} height={s.h} priority className={cn(s.cls, 'w-auto object-contain', imgClassName, extra)} />
  );
  const content =
    tone === 'light' ? (
      img(s.light)
    ) : (
      <>
        {img(s.dark, 'dark:hidden')}
        {img(s.light, 'hidden dark:block')}
      </>
    );
  const cls = cn('inline-flex items-center', className);
  if (href === null) return <span className={cls} role="img" aria-label="Quvex">{content}</span>;
  return (
    <Link href={href} aria-label="Quvex home" className={cls}>
      {content}
    </Link>
  );
}
