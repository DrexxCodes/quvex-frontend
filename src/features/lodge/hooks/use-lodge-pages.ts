'use client';

import { useCallback } from 'react';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { lodgeApi } from '../api';
import type { BrowseFilters, LodgeCardData } from '../types';

/** Infinite browse: 20 lodges a page, restarts whenever the filters change. */
export function useLodgePages(filters: BrowseFilters) {
  const load = useCallback((cursor: string | null) => lodgeApi.browse(filters, cursor), [filters]);
  return usePaged<LodgeCardData>(load, JSON.stringify(filters), true);
}
