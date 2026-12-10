import { api } from '@/lib/api';
import type { ProductDetail } from './types';

export const productPublicApi = {
  get: (id: string) => api<{ product: ProductDetail }>(`/catalog/products/${encodeURIComponent(id)}`, { next: { revalidate: 10 } }).then((r) => r.product),
};
