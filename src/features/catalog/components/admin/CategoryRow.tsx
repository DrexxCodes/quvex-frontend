'use client';

import { ChevronDown, ChevronUp, GripVertical, ListTree, Pencil, Trash2 } from 'lucide-react';
import Image from 'next/image';
import type { DragEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { plural } from '@/lib/format';
import type { Category } from '../../types';
import { CategoryIcon } from '../CategoryIcon';

interface Props {
  category: Category;
  index: number;
  last: boolean;
  dragging: boolean;
  dropTarget: boolean;
  disabled: boolean;
  onMove: (from: number, to: number) => void;
  onEdit: () => void;
  onSubs: () => void;
  onDelete: () => void;
  onDragStart: (e: DragEvent) => void;
  onDragOver: (e: DragEvent) => void;
  onDrop: (e: DragEvent) => void;
  onDragEnd: () => void;
}

/** Drag the row (mouse) or use the arrows (keyboard and touch). Counts here are the live stored field. */
export function CategoryRow({ category: c, index, last, dragging, dropTarget, disabled, onMove, onEdit, onSubs, onDelete, ...drag }: Props) {
  return (
    <li
      draggable={!disabled}
      onDragStart={drag.onDragStart}
      onDragOver={drag.onDragOver}
      onDrop={drag.onDrop}
      onDragEnd={drag.onDragEnd}
      className={cn(
        'flex flex-wrap items-center gap-3 rounded-card border bg-card p-3 shadow-card transition-opacity sm:flex-nowrap sm:p-4',
        dropTarget ? 'border-primary' : 'border-border',
        dragging && 'opacity-40',
      )}
    >
      <span className="flex shrink-0 items-center">
        <GripVertical className="hidden size-5 cursor-grab text-muted-foreground sm:block" aria-hidden="true" />
        <span className="flex flex-col">
          <button type="button" aria-label={`Move ${c.name} up`} disabled={disabled || index === 0} onClick={() => onMove(index, index - 1)} className="tap -my-2 grid place-items-center text-muted-foreground hover:text-foreground disabled:opacity-30">
            <ChevronUp className="size-4" aria-hidden="true" />
          </button>
          <button type="button" aria-label={`Move ${c.name} down`} disabled={disabled || last} onClick={() => onMove(index, index + 1)} className="tap -my-2 grid place-items-center text-muted-foreground hover:text-foreground disabled:opacity-30">
            <ChevronDown className="size-4" aria-hidden="true" />
          </button>
        </span>
      </span>

      <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary-soft text-primary-soft-foreground">
        {c.imageUrl ? <Image src={c.imageUrl} alt="" fill sizes="48px" className="object-cover" /> : <CategoryIcon name={c.icon} className="size-5" />}
      </span>

      <span className="min-w-0 flex-1 basis-40">
        <span className="block truncate font-semibold tracking-tight">{c.name}</span>
        <span className="block truncate text-xs text-muted-foreground">/categories/{c.slug}</span>
      </span>

      <span className="flex flex-wrap items-center gap-2">
        <Badge tone={c.isActive ? 'success' : 'neutral'}>{c.isActive ? 'Visible' : 'Hidden'}</Badge>
        <Badge tone="info" aria-label={`${plural(c.productCount, 'product')} listed`}>{plural(c.productCount, 'product')}</Badge>
      </span>

      <span className="ml-auto flex items-center">
        <Button variant="ghost" size="sm" onClick={onSubs} aria-label={`Sub categories of ${c.name}`}>
          <ListTree className="size-4" aria-hidden="true" />
          {c.subCategories.length}
        </Button>
        <Button variant="ghost" size="icon" onClick={onEdit} aria-label={`Edit ${c.name}`}><Pencil className="size-4" aria-hidden="true" /></Button>
        <Button variant="ghost" size="icon" onClick={onDelete} aria-label={`Delete ${c.name}`}><Trash2 className="size-4" aria-hidden="true" /></Button>
      </span>
    </li>
  );
}
