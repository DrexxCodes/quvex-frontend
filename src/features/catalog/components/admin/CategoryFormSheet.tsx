'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { adminCatalogApi } from '../../api';
import { useAdminCatalogue, errorText } from '../../hooks/use-admin-catalogue';
import { categoryFormSchema, suggestSlug } from '../../schemas';
import type { CategoryFormValues } from '../../schemas';
import type { Category } from '../../types';
import { CategoryImageUpload } from './CategoryImageUpload';
import { IconPicker } from './IconPicker';

type Admin = ReturnType<typeof useAdminCatalogue>;

function Form({ category, admin, onDone }: { category: Category | null; admin: Admin; onDone: () => void }) {
  const [v, setV] = useState<CategoryFormValues>({
    name: category?.name ?? '',
    slug: category?.slug ?? '',
    description: category?.description ?? '',
    icon: category?.icon ?? '',
    imageUrl: category?.imageUrl ?? '',
    isActive: category?.isActive ?? true,
  });
  // The slug follows the name until the admin edits it (or when editing an existing category, never).
  const [slugTouched, setSlugTouched] = useState(Boolean(category));
  const [errors, setErrors] = useState<Partial<Record<keyof CategoryFormValues, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof CategoryFormValues>(k: K, value: CategoryFormValues[K]) => setV((p) => ({ ...p, [k]: value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = categoryFormSchema.safeParse(v);
    if (!parsed.success) {
      const next: typeof errors = {};
      for (const issue of parsed.error.issues) next[issue.path[0] as keyof CategoryFormValues] ??= issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    setFormError(null);
    setBusy(true);
    const d = parsed.data;
    const body = { name: d.name, slug: d.slug, description: d.description || null, icon: d.icon || null, imageUrl: d.imageUrl || null, isActive: d.isActive };
    try {
      const saved = await admin.run((t) => (category ? adminCatalogApi.updateCategory(t, category.id, body) : adminCatalogApi.createCategory(t, body)));
      admin.upsert(saved);
      onDone();
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field label="Name" error={errors.name}>
        {({ id, describedBy, invalid }) => (
          <Input
            id={id}
            value={v.name}
            maxLength={60}
            autoFocus
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            onChange={(e) => {
              set('name', e.target.value);
              if (!slugTouched) set('slug', suggestSlug(e.target.value));
            }}
          />
        )}
      </Field>

      <Field label="URL slug" hint={`Shown in the link: /categories/${v.slug || 'your-slug'}`} error={errors.slug}>
        {({ id, describedBy, invalid }) => (
          <Input
            id={id}
            value={v.slug}
            maxLength={60}
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            onChange={(e) => {
              setSlugTouched(true);
              set('slug', e.target.value.toLowerCase());
            }}
          />
        )}
      </Field>

      <Field label="Description (optional)" error={errors.description}>
        {({ id, describedBy, invalid }) => <Textarea id={id} value={v.description} maxLength={300} rows={3} aria-describedby={describedBy} aria-invalid={invalid || undefined} onChange={(e) => set('description', e.target.value)} />}
      </Field>

      <div className="space-y-2">
        <p className="text-sm font-medium">Icon</p>
        <IconPicker value={v.icon} onChange={(k) => set('icon', k)} />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Image</p>
        <CategoryImageUpload value={v.imageUrl} onChange={(u) => set('imageUrl', u)} />
      </div>

      <div className="flex items-center justify-between gap-4 rounded-card bg-muted px-4 py-2">
        <span id="cat-active" className="text-sm">
          <span className="block font-medium">Visible in the store</span>
          <span className="block text-muted-foreground">Turn off to hide it from shoppers without deleting.</span>
        </span>
        <Switch checked={v.isActive} onCheckedChange={(c) => set('isActive', c)} aria-labelledby="cat-active" />
      </div>

      {formError ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{formError}</p> : null}

      <Button type="submit" size="lg" className="w-full" loading={busy}>
        {category ? 'Save changes' : 'Add category'}
      </Button>
    </form>
  );
}

export function CategoryFormSheet({ open, category, admin, onClose }: { open: boolean; category: Category | null; admin: Admin; onClose: () => void }) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()} title={category ? `Edit ${category.name}` : 'Add category'} size="md">
      {open ? <Form key={category?.id ?? 'new'} category={category} admin={admin} onDone={onClose} /> : null}
    </Sheet>
  );
}
