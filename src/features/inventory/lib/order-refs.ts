/** Sale movements are noted "Sold in order QV-AAAA, QV-BBBB". Pulls the order numbers out so the history can link to them. */
const SALE_NOTE = /^Sold in order\s+(.+)$/i;
const ORDER_NUMBER = /^QV-[A-Z0-9]{8}$/;

export interface NoteParts {
  prefix: string;
  orders: string[];
}

/** `null` when the note is not a sale note, so other notes (restock, adjustment) stay plain text. */
export function parseSaleNote(note: string | null): NoteParts | null {
  const m = note ? SALE_NOTE.exec(note.trim()) : null;
  if (!m?.[1]) return null;
  const orders = m[1].split(',').map((n) => n.trim()).filter((n) => ORDER_NUMBER.test(n));
  return orders.length ? { prefix: 'Sold in order', orders } : null;
}

/** Where a seller reads one of their orders. */
export const sellerOrderHref = (orderNumber: string) => `/dashboard/orders?open=${encodeURIComponent(orderNumber)}`;
