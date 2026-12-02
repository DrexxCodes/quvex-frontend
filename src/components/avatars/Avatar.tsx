import { avatarDataUri } from '@/lib/dicebear';
import { cn } from '@/lib/cn';

interface AvatarProps {
  /** Buyer email, or seller username. */
  seed: string;
  kind?: 'buyer' | 'seller';
  /** A real image (seller logo) wins over the generated one. */
  src?: string | null;
  size?: number;
  alt?: string;
  className?: string;
}

/** Plain <img> on purpose: generated avatars are data URIs, and logos are small public files. */
export function Avatar({ seed, kind = 'buyer', src, size = 40, alt = '', className }: AvatarProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src ?? avatarDataUri(seed, kind)}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className={cn('shrink-0 rounded-full bg-muted object-cover', className)}
      style={{ width: size, height: size }}
    />
  );
}
