'use client';

import { useEffect, useState } from 'react';
import { catalogApi } from '@/features/catalog';
import type { Category } from '@/features/catalog';

/** Active categories with their sub categories, for the product form pickers. */
export function useCategories() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    catalogApi
      .categories()
      .then((c) => live && setCategories(c))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);
  return { categories, failed };
}
