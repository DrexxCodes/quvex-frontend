import { createAvatar } from '@dicebear/core';
import { lorelei, thumbs } from '@dicebear/collection';

const cache = new Map<string, string>();

/**
 * Deterministic SVG avatars, no stored image needed. Same seed always gives the same face.
 * Buyers: `lorelei`, seeded by email. Sellers without a logo: `thumbs`, seeded by username.
 */
export function avatarDataUri(seed: string, kind: 'buyer' | 'seller' = 'buyer'): string {
  const key = `${kind}:${seed.trim().toLowerCase()}`;
  let uri = cache.get(key);
  if (!uri) {
    uri =
      kind === 'buyer'
        ? createAvatar(lorelei, { seed: key, radius: 50 }).toDataUri()
        : createAvatar(thumbs, { seed: key, radius: 50 }).toDataUri();
    if (cache.size > 500) cache.clear();
    cache.set(key, uri);
  }
  return uri;
}
