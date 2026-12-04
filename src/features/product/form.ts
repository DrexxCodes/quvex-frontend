import { isMoney, koboToNairaText, nairaToKobo } from '@/lib/format';
import type { ProductCondition } from '@/features/catalog';
import { UNTITLED } from './constants';
import { publishIssues } from './readiness';
import type { MediaKind, ProductPayload, PublishIssue, SellerProduct } from './types';

/** Everything on the form is text or a simple value, so inputs stay controlled and money is parsed only when saving. */
export interface ValueForm {
  key: string;
  id?: string;
  label: string;
  /** Naira text, "0" for no change. */
  adjustment: string;
  quantity: string;
  skuSuffix: string;
  imageUrl: string;
}
export interface GroupForm {
  key: string;
  id?: string;
  name: string;
  required: boolean;
  values: ValueForm[];
}
export interface FormValue {
  title: string;
  description: string;
  categoryId: string;
  subCategoryId: string;
  price: string;
  compareAt: string;
  condition: ProductCondition;
  tags: string[];
  sku: string;
  trackQuantity: boolean;
  stock: string;
  lowStock: string;
  fulfilmentNote: string;
  media: Array<{ kind: MediaKind; url: string }>;
  groups: GroupForm[];
}

let counter = 0;
export const newKey = () => `k${Date.now().toString(36)}${(counter++).toString(36)}`;

export const emptyValue = (label = ''): ValueForm => ({ key: newKey(), label, adjustment: '0', quantity: '', skuSuffix: '', imageUrl: '' });
export const emptyGroup = (name = ''): GroupForm => ({ key: newKey(), name, required: false, values: [emptyValue()] });

export const emptyForm = (): FormValue => ({
  title: '', description: '', categoryId: '', subCategoryId: '', price: '', compareAt: '', condition: 'new', tags: [], sku: '',
  trackQuantity: false, stock: '', lowStock: '5', fulfilmentNote: '', media: [], groups: [],
});

const intText = (n: number | null) => (n === null ? '' : String(n));

export function toForm(p: SellerProduct): FormValue {
  return {
    title: p.title === UNTITLED ? '' : p.title,
    description: p.description ?? '',
    categoryId: p.categoryId ?? '',
    subCategoryId: p.subCategoryId ?? '',
    price: koboToNairaText(p.priceKobo),
    compareAt: koboToNairaText(p.compareAtPriceKobo),
    condition: p.condition,
    tags: p.tags,
    sku: p.sku ?? '',
    trackQuantity: p.trackQuantity,
    stock: intText(p.stockQuantity),
    lowStock: p.lowStockThreshold === null ? '' : String(p.lowStockThreshold),
    fulfilmentNote: p.fulfilmentNote ?? '',
    media: p.media.map((m) => ({ kind: m.kind, url: m.url })),
    groups: p.variationGroups.map((g) => ({
      key: g.id,
      id: g.id,
      name: g.name,
      required: g.required,
      values: g.values.map((v) => ({ key: v.id, id: v.id, label: v.label, adjustment: koboToNairaText(v.priceAdjustmentKobo) || '0', quantity: intText(v.quantity), skuSuffix: v.skuSuffix ?? '', imageUrl: v.imageUrl ?? '' })),
    })),
  };
}

const orNull = (s: string) => (s.trim() === '' ? null : s.trim());
const intOrNull = (s: string) => (/^\d{1,7}$/.test(s.trim()) ? Number(s.trim()) : null);

/** Form to API body. Blank group names and values are dropped, money text becomes integer kobo. */
export function toPayload(f: FormValue): ProductPayload {
  return {
    title: f.title.trim(),
    description: orNull(f.description),
    categoryId: orNull(f.categoryId),
    subCategoryId: orNull(f.subCategoryId),
    priceKobo: nairaToKobo(f.price),
    compareAtPriceKobo: nairaToKobo(f.compareAt),
    condition: f.condition,
    tags: f.tags,
    sku: orNull(f.sku),
    trackQuantity: f.trackQuantity,
    stockQuantity: intOrNull(f.stock),
    lowStockThreshold: intOrNull(f.lowStock),
    fulfilmentNote: orNull(f.fulfilmentNote),
    media: f.media,
    variationGroups: f.groups
      .filter((g) => g.name.trim() !== '')
      .map((g) => ({
        ...(g.id ? { id: g.id } : {}),
        name: g.name.trim(),
        required: g.required,
        values: g.values
          .filter((v) => v.label.trim() !== '')
          .map((v) => ({
            ...(v.id ? { id: v.id } : {}),
            label: v.label.trim(),
            priceAdjustmentKobo: nairaToKobo(v.adjustment) ?? 0,
            quantity: intOrNull(v.quantity),
            skuSuffix: orNull(v.skuSuffix),
            imageUrl: orNull(v.imageUrl),
          })),
      })),
  };
}

/** Problems that stop a save (a draft may be incomplete, but not malformed). Keys are field names, plus `g<i>` and `g<i>v<j>` paths for variations. */
export function formErrors(f: FormValue): Record<string, string> {
  const e: Record<string, string> = {};
  if (f.title.trim().length > 140) e.title = 'Keep the name under 140 characters';
  if (f.title.trim().length > 0 && f.title.trim().length < 3) e.title = 'Use at least 3 characters';
  if (!isMoney(f.price)) e.price = 'Enter an amount like 5000 or 5000.50';
  if (!isMoney(f.compareAt)) e.compareAt = 'Enter an amount like 7500';
  const price = nairaToKobo(f.price);
  const compare = nairaToKobo(f.compareAt);
  if (!e.price && !e.compareAt && price !== null && compare !== null && compare <= price) e.compareAt = 'Must be higher than the price';
  if (f.trackQuantity && f.stock.trim() !== '' && intOrNull(f.stock) === null) e.stock = 'Whole numbers only';
  if (f.lowStock.trim() !== '' && intOrNull(f.lowStock) === null) e.lowStock = 'Whole numbers only';
  if (f.description.length > 20000) e.description = 'Keep the description under 20,000 characters';

  const names = new Set<string>();
  f.groups.forEach((g, gi) => {
    const name = g.name.trim().toLowerCase();
    if (!name) return;
    if (names.has(name)) e[`g${gi}`] = 'Two variations share this name';
    names.add(name);
    const labels = new Set<string>();
    let any = false;
    g.values.forEach((v, vi) => {
      const label = v.label.trim().toLowerCase();
      if (!label) return;
      any = true;
      if (labels.has(label)) e[`g${gi}v${vi}`] = 'Already added';
      labels.add(label);
      if (!isMoney(v.adjustment) || (nairaToKobo(v.adjustment) ?? 0) < 0) e[`g${gi}v${vi}a`] = 'Amount like 1000';
      if (f.trackQuantity && v.quantity.trim() !== '' && intOrNull(v.quantity) === null) e[`g${gi}v${vi}q`] = 'Whole number';
    });
    if (!any) e[`g${gi}`] = 'Add at least one value, or remove this variation';
  });
  return e;
}

export const formIssues = (f: FormValue): PublishIssue[] => publishIssues(toPayload(f));
