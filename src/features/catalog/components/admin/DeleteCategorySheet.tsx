'use client';

import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { plural } from '@/lib/format';
import { adminCatalogApi } from '../../api';
import { errorText } from '../../hooks/use-admin-catalogue';
import type { useAdminCatalogue } from '../../hooks/use-admin-catalogue';
import type { Category } from '../../types';

type Admin = ReturnType<typeof useAdminCatalogue>;

function Body({ category, admin, onClose }: { category: Category; admin: Admin; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await admin.run((t) => adminCatalogApi.deleteCategory(t, category.id));
      admin.remove(category.id);
      onClose();
    } catch (e) {
      setError(errorText(e)); // the API refuses while products still use the category
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        This removes <strong className="text-foreground">{category.name}</strong>
        {category.subCategories.length ? ` and its ${plural(category.subCategories.length, 'sub category', 'sub categories')}` : ''}. It cannot be undone.
        {category.productCount > 0 ? ` It currently shows ${plural(category.productCount, 'product')}, so deleting will most likely be refused. Turn it off instead.` : ''}
      </p>
      {error ? <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p> : null}
      <div className="flex gap-3">
        <Button variant="outline" className="flex-1" onClick={onClose} disabled={busy}>Keep it</Button>
        <Button variant="danger" className="flex-1" onClick={confirm} loading={busy}>Delete</Button>
      </div>
    </div>
  );
}

export function DeleteCategorySheet({ category, admin, onClose }: { category: Category | null; admin: Admin; onClose: () => void }) {
  return (
    <Sheet open={Boolean(category)} onOpenChange={(o) => !o && onClose()} title="Delete category?" size="sm">
      {category ? <Body category={category} admin={admin} onClose={onClose} /> : null}
    </Sheet>
  );
}
