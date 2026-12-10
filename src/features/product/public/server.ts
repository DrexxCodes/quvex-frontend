import 'server-only';
import { cache } from 'react';
import { ApiError } from '@/lib/api';
import { productPublicApi } from './api';
import type { ProductDetail } from './types';

export type ProductLoad = { status: 'ok'; product: ProductDetail } | { status: 'missing' } | { status: 'failed' };

/** Never throws: an unreachable API is a friendly page, a hidden product is a 404. */
export const loadProduct = cache(async (id: string): Promise<ProductLoad> => {
  try {
    return { status: 'ok', product: await productPublicApi.get(id) };
  } catch (e) {
    return e instanceof ApiError && (e.status === 404 || e.status === 400) ? { status: 'missing' } : { status: 'failed' };
  }
});
