'use client';

import { Check, ChevronDown, ChevronUp, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { adminCatalogApi } from '../../api';
import { errorText } from '../../hooks/use-admin-catalogue';
import type { useAdminCatalogue } from '../../hooks/use-admin-catalogue';
import { moveItem } from '../../reorder';
import { subCategoryFormSchema } from '../../schemas';
import type { Category, SubCategory } from '../../types';

type Admin = ReturnType<typeof useAdminCatalogue>;

function Row({ sub, index, last, busy, onMove, onSave, onToggle, onDelete }: {
  sub: SubCategory; index: number; last: boolean; busy: boolean;
  onMove: (from: number, to: number) => void;
  onSave: (name: string) => Promise<void>;
  onToggle: (active: boolean) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(sub.name);
  const [confirm, setConfirm] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (name.trim() === sub.name) return setEditing(false);
    await onSave(name);
    setEditing(false);
  }

  return (
    <li className="flex flex-wrap items-center gap-2 rounded-card border border-border bg-card px-3 py-2">
      <span className="flex flex-col">
        <button type="button" className="tap -my-2 grid place-items-center text-muted-foreground hover:text-foreground disabled:opacity-30" aria-label={`Move ${sub.name} up`} disabled={busy || index === 0} onClick={() => onMove(index, index - 1)}>
          <ChevronUp className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className="tap -my-2 grid place-items-center text-muted-foreground hover:text-foreground disabled:opacity-30" aria-label={`Move ${sub.name} down`} disabled={busy || last} onClick={() => onMove(index, index + 1)}>
          <ChevronDown className="size-4" aria-hidden="true" />
        </button>
      </span>

      {editing ? (
        <form onSubmit={save} className="flex min-w-0 flex-1 items-center gap-1">
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus aria-label="Sub category name" className="h-10" />
          <Button type="submit" size="icon" variant="ghost" aria-label="Save name"><Check className="size-5" aria-hidden="true" /></Button>
          <Button size="icon" variant="ghost" aria-label="Cancel" onClick={() => { setName(sub.name); setEditing(false); }}><X className="size-5" aria-hidden="true" /></Button>
        </form>
      ) : (
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-sm font-medium ${sub.isActive ? '' : 'text-muted-foreground line-through'}`}>{sub.name}</span>
          <span className="block truncate text-xs text-muted-foreground">{sub.slug}</span>
        </span>
      )}

      {!editing && !confirm ? (
        <span className="ml-auto flex items-center">
          <Switch checked={sub.isActive} onCheckedChange={onToggle} disabled={busy} aria-label={`${sub.name} visible in the store`} />
          <Button size="icon" variant="ghost" aria-label={`Rename ${sub.name}`} onClick={() => setEditing(true)}><Pencil className="size-4" aria-hidden="true" /></Button>
          <Button size="icon" variant="ghost" aria-label={`Delete ${sub.name}`} onClick={() => setConfirm(true)}><Trash2 className="size-4" aria-hidden="true" /></Button>
        </span>
      ) : null}

      {confirm ? (
        <span className="ml-auto flex items-center gap-2">
          <span className="text-sm">Delete?</span>
          <Button size="sm" variant="danger" onClick={onDelete}>Delete</Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Keep</Button>
        </span>
      ) : null}
    </li>
  );
}

function Body({ category, admin }: { category: Category; admin: Admin }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const subs = category.subCategories;

  /** Wraps a write: shows its error inline and always clears the busy flag. */
  async function guard(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const add = (e: FormEvent) => {
    e.preventDefault();
    const parsed = subCategoryFormSchema.safeParse({ name });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? 'Check the name');
    void guard(async () => {
      admin.patchSub(await admin.run((t) => adminCatalogApi.createSubCategory(t, category.id, { name: parsed.data.name })));
      setName('');
    });
  };

  const move = (from: number, to: number) =>
    void guard(async () => {
      const before = admin.categories;
      const ordered = moveItem(subs, from, to);
      admin.patch(category.id, { subCategories: ordered }); // optimistic
      try {
        admin.upsert(await admin.run((t) => adminCatalogApi.reorderSubCategories(t, category.id, ordered.map((s) => s.id))));
      } catch (e) {
        if (before) admin.setCategories(before);
        throw e;
      }
    });

  return (
    <div className="space-y-4">
      <form onSubmit={add} className="flex gap-2">
        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="New sub category, e.g. Android phones" aria-label="New sub category name" />
        <Button type="submit" loading={busy}>Add</Button>
      </form>
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
      {subs.length ? (
        <ul className="space-y-2">
          {subs.map((s, i) => (
            <Row
              key={s.id}
              sub={s}
              index={i}
              last={i === subs.length - 1}
              busy={busy}
              onMove={move}
              onSave={(n) => guard(async () => admin.patchSub(await admin.run((t) => adminCatalogApi.updateSubCategory(t, s.id, { name: n.trim() }))))}
              onToggle={(isActive) => void guard(async () => admin.patchSub(await admin.run((t) => adminCatalogApi.updateSubCategory(t, s.id, { isActive }))))}
              onDelete={() => void guard(async () => { await admin.run((t) => adminCatalogApi.deleteSubCategory(t, s.id)); admin.removeSub(category.id, s.id); })}
            />
          ))}
        </ul>
      ) : (
        <p className="py-6 text-center text-sm text-muted-foreground">No sub categories yet. Products in this category can still be listed without one.</p>
      )}
    </div>
  );
}

export function SubCategorySheet({ category, admin, onClose }: { category: Category | null; admin: Admin; onClose: () => void }) {
  return (
    <Sheet open={Boolean(category)} onOpenChange={(o) => !o && onClose()} title={category ? `${category.name}: sub categories` : 'Sub categories'} size="md">
      {category ? <Body category={category} admin={admin} /> : null}
    </Sheet>
  );
}
