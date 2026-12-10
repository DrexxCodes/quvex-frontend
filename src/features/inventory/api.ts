import { api } from '@/lib/api';
import type { InventoryCounts, InventoryFilter, InventoryItem, LowStockAlert, Movement, StockUpdate } from './types';

export const inventoryApi = {
  list: (token: string, p: { filter: InventoryFilter; q?: string; cursor?: string | null }, signal?: AbortSignal) => {
    const s = new URLSearchParams({ filter: p.filter, limit: '20' });
    if (p.q?.trim()) s.set('q', p.q.trim());
    if (p.cursor) s.set('cursor', p.cursor);
    return api<{ items: InventoryItem[]; nextCursor: string | null; counts: InventoryCounts }>(`/seller/inventory?${s}`, { token, ...(signal ? { signal } : {}) });
  },
  alerts: (token: string) => api<{ items: LowStockAlert[] }>('/seller/inventory/alerts', { token }).then((r) => r.items),
  movements: (token: string, productId: string, cursor?: string | null) =>
    api<{ items: Movement[]; nextCursor: string | null }>(`/seller/inventory/products/${productId}/movements?limit=20${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { token }),
  setStock: (token: string, updates: StockUpdate[]) => api<{ updated: Array<{ productId: string; variationValueId: string | null; quantity: number }>; changed: number }>('/seller/inventory/stock', { method: 'PATCH', token, body: { updates } }),
};
