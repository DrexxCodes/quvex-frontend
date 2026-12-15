/** Only allow same-site relative paths, so `?next=` cannot bounce people to another domain. */
export function safeNext(next: string | null | undefined, fallback = '/'): string {
  if (!next) return fallback;
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  return next;
}

/** `/login` or `/signup` link that carries the page to return to. A missing or unsafe `next` gives the bare path. */
export function withNext(path: string, next: string | null | undefined): string {
  const safe = safeNext(next, '');
  return safe ? `${path}?next=${encodeURIComponent(safe)}` : path;
}

/** True when `next` leads to the checkout page, so auth screens can say why they were opened. */
export function isCheckoutNext(next: string | null | undefined): boolean {
  const safe = safeNext(next, '');
  return safe === '/checkout' || safe.startsWith('/checkout?');
}
