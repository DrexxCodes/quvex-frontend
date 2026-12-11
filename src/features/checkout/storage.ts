const KEY = 'quvex.orderLinks.v1';
const MAX = 20;

/**
 * A guest has no account, so the signed link token for each purchase is kept in this browser (it is also in the link we show them).
 * Losing it only means using the link again. It never grants more than that one purchase.
 */
export function saveOrderLink(checkoutId: string, token: string): void {
  try {
    const all = readAll().filter((l) => l.checkoutId !== checkoutId);
    all.unshift({ checkoutId, token });
    localStorage.setItem(KEY, JSON.stringify(all.slice(0, MAX)));
  } catch {
    // storage unavailable: the link on the success page still works
  }
}

export function readOrderLinks(): Array<{ checkoutId: string; token: string }> {
  return readAll();
}

export const orderLinkFor = (checkoutId: string): string | null => readAll().find((l) => l.checkoutId === checkoutId)?.token ?? null;

function readAll(): Array<{ checkoutId: string; token: string }> {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(data)) return [];
    return data.filter((d): d is { checkoutId: string; token: string } => !!d && typeof d.checkoutId === 'string' && typeof d.token === 'string');
  } catch {
    return [];
  }
}

const PENDING_KEY = 'quvex.pendingPayments.v1';
const PENDING_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export interface PendingPayment {
  reference: string;
  /** Cart lines that were sent to Paystack, so only those are removed once paid (anything added later stays). */
  lines: Array<{ productId: string; valueIds: string[] }>;
  at: number;
}

/** Remembers a payment that was handed to Paystack, so the cart can be emptied even if the buyer never returns to our page. */
export function savePendingPayment(p: PendingPayment): void {
  try {
    const all = readPendingPayments().filter((x) => x.reference !== p.reference);
    all.unshift(p);
    localStorage.setItem(PENDING_KEY, JSON.stringify(all.slice(0, 5)));
  } catch {
    // storage unavailable: the return page still clears the cart
  }
}

export function readPendingPayments(): PendingPayment[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(PENDING_KEY) ?? '[]');
    if (!Array.isArray(data)) return [];
    const now = Date.now();
    return data.filter(
      (d): d is PendingPayment => !!d && typeof d.reference === 'string' && Array.isArray(d.lines) && typeof d.at === 'number' && now - d.at < PENDING_MAX_AGE_MS,
    );
  } catch {
    return [];
  }
}

export function clearPendingPayment(reference: string): void {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(readPendingPayments().filter((x) => x.reference !== reference)));
  } catch {
    // nothing to do
  }
}
