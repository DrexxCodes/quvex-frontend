'use client';

import { LayoutGrid, Plus, RefreshCw } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { adminCatalogApi } from '../../api';
import { errorText, useAdminCatalogue } from '../../hooks/use-admin-catalogue';
import { useLiveCategories } from '../../hooks/use-live-categories';
import { moveItem } from '../../reorder';
import type { Category } from '../../types';
import { StateCard } from '../StateCard';
import { CategoryFormSheet } from './CategoryFormSheet';
import { CategoryRow } from './CategoryRow';
import { DeleteCategorySheet } from './DeleteCategorySheet';
import { SubCategorySheet } from './SubCategorySheet';

/** Admin screen for categories and sub categories: add, edit, hide, delete, drag to reorder, live product counts. */
export function CatalogueManager() {
  const admin = useAdminCatalogue();
  const { categories, setCategories, patch, refresh, run, ready, signedIn, error } = admin;

  const [form, setForm] = useState<{ category: Category | null } | null>(null);
  const [subsId, setSubsId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const live = useLiveCategories({
    known: useCallback((id: string) => Boolean(categories?.some((c) => c.id === id)), [categories]),
    onRow: patch,
    onStructureChange: refresh,
  });

  async function commitOrder(next: Category[]) {
    const before = categories;
    setCategories(next); // optimistic: the list moves at once
    setSaving(true);
    setNotice(null);
    try {
      setCategories(await run((t) => adminCatalogApi.reorderCategories(t, next.map((c) => c.id))));
    } catch (e) {
      setCategories(before);
      setNotice({ tone: 'error', text: `Could not save the new order. ${errorText(e)}` });
    } finally {
      setSaving(false);
    }
  }

  const move = (from: number, to: number) => categories && void commitOrder(moveItem(categories, from, to));

  async function recount() {
    setNotice(null);
    try {
      const { corrected } = await run((t) => adminCatalogApi.recount(t));
      await refresh();
      setNotice({ tone: 'ok', text: corrected ? `Fixed the product count on ${corrected} ${corrected === 1 ? 'category' : 'categories'}.` : 'Every count was already correct.' });
    } catch (e) {
      setNotice({ tone: 'error', text: errorText(e) });
    }
  }

  const subsCategory = categories?.find((c) => c.id === subsId) ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Categories</h2>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            Drag rows, or use the arrows, to set the order shoppers see.
            <span className="inline-flex items-center gap-1.5 text-xs" role="status">
              <span aria-hidden="true" className={`size-2 rounded-full ${live ? 'bg-brand' : 'bg-border'}`} />
              {live ? 'Counts update live' : 'Live counts offline'}
            </span>
          </p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={recount} disabled={!signedIn} title="Rebuild every product count from the products table">
            <RefreshCw className="size-4" aria-hidden="true" />
            Recount
          </Button>
          <Button onClick={() => setForm({ category: null })} disabled={!signedIn}>
            <Plus className="size-4" aria-hidden="true" />
            Add category
          </Button>
        </div>
      </div>

      {notice ? (
        <p role={notice.tone === 'error' ? 'alert' : 'status'} className={`rounded-card px-4 py-3 text-sm ${notice.tone === 'error' ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success'}`}>
          {notice.text}
        </p>
      ) : null}

      {error ? (
        <StateCard icon={LayoutGrid} title="Could not load categories" body={error} action={<Button variant="outline" onClick={refresh}>Try again</Button>} />
      ) : !ready || (signedIn && !categories) ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-card" />)}
        </div>
      ) : !categories?.length ? (
        <StateCard icon={LayoutGrid} title="No categories yet" body="Add your first category so sellers have somewhere to list." action={<Button onClick={() => setForm({ category: null })}><Plus className="size-4" aria-hidden="true" />Add category</Button>} />
      ) : (
        <ul className="space-y-3">
          {categories.map((c, i) => (
            <CategoryRow
              key={c.id}
              category={c}
              index={i}
              last={i === categories.length - 1}
              dragging={dragId === c.id}
              dropTarget={overId === c.id && dragId !== c.id}
              disabled={saving}
              onMove={move}
              onEdit={() => setForm({ category: c })}
              onSubs={() => setSubsId(c.id)}
              onDelete={() => setDeleting(c)}
              onDragStart={(e) => { setDragId(c.id); e.dataTransfer.effectAllowed = 'move'; }}
              onDragOver={(e) => { if (dragId) { e.preventDefault(); setOverId(c.id); } }}
              onDrop={(e) => {
                e.preventDefault();
                const from = categories.findIndex((x) => x.id === dragId);
                setDragId(null);
                setOverId(null);
                if (from !== -1 && from !== i) move(from, i);
              }}
              onDragEnd={() => { setDragId(null); setOverId(null); }}
            />
          ))}
        </ul>
      )}

      <CategoryFormSheet open={Boolean(form)} category={form?.category ?? null} admin={admin} onClose={() => setForm(null)} />
      <SubCategorySheet category={subsCategory} admin={admin} onClose={() => setSubsId(null)} />
      <DeleteCategorySheet category={deleting} admin={admin} onClose={() => setDeleting(null)} />
    </div>
  );
}
