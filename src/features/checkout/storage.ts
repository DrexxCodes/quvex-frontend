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
