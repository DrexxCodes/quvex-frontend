'use client';

import { useEffect, useRef, useState } from 'react';
import { useSupabase } from '@/features/auth';
import type { Category } from '../types';

interface LiveRow {
  id: string;
  product_count: number;
  is_active: boolean;
}

/**
 * Subscribes to category changes (Supabase Realtime) so product counts move on screen the moment a product is
 * published, approved, paused or deleted anywhere. Counts and the active flag are patched in place; a category added
 * or removed elsewhere triggers one debounced refetch. Admin screens only: public pages rely on the edge cache.
 */
export function useLiveCategories(opts: {
  known: (id: string) => boolean;
  onRow: (id: string, patch: Pick<Category, 'productCount' | 'isActive'>) => void;
  onStructureChange: () => void;
}) {
  const supabase = useSupabase();
  const [live, setLive] = useState(false);
  const latest = useRef(opts);
  useEffect(() => {
    latest.current = opts;
  });

  useEffect(() => {
    if (!supabase) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refetchSoon = () => {
      clearTimeout(timer);
      timer = setTimeout(() => latest.current.onStructureChange(), 500);
    };

    const channel = supabase
      .channel('admin-categories')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'categories' }, (payload) => {
        const row = payload.new as LiveRow;
        if (latest.current.known(row.id)) latest.current.onRow(row.id, { productCount: row.product_count, isActive: row.is_active });
        else refetchSoon();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'categories' }, (payload) => {
        if (!latest.current.known((payload.new as LiveRow).id)) refetchSoon();
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'categories' }, (payload) => {
        const id = (payload.old as Partial<LiveRow>).id;
        if (!id || latest.current.known(id)) refetchSoon();
      })
      .subscribe((status) => setLive(status === 'SUBSCRIBED'));

    return () => {
      clearTimeout(timer);
      void supabase.removeChannel(channel);
      setLive(false);
    };
  }, [supabase]);

  return live;
}
