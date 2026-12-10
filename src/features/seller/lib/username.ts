/**
 * A store URL carries the username with or without "@" and may arrive percent encoded (%40name). This returns the bare lowercase
 * username, or null when the text cannot be a username at all (so the page is a plain 404 and no request is made).
 */
export function parseStoreParam(raw: string): string | null {
  let text = raw;
  try {
    text = decodeURIComponent(raw);
  } catch {
    return null;
  }
  const name = text.replace(/^@/, '').toLowerCase();
  return /^[a-z0-9_]{3,30}$/.test(name) ? name : null;
}

/** The one canonical store path. */
export const storePath = (username: string): string => `/seller/@${username}`;

/** True for `/seller/name` (no @): the proxy sends those to the canonical `/seller/@name`. */
export function needsStoreRedirect(pathname: string): string | null {
  const m = /^\/seller\/([^/@][^/]*)\/?$/.exec(pathname);
  if (!m) return null;
  const name = parseStoreParam(m[1]!);
  return name ? storePath(name) : null;
}
