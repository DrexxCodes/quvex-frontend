import { CONDITION_OPTIONS, PAGE_SIZE, SORT_OPTIONS } from './constants';
import type { BrowseFilters, ProductCondition, ProductSort } from './types';

type SearchParams = Record<string, string | string[] | undefined>;

export const DEFAULT_FILTERS: BrowseFilters = { q: '', sub: null, minNaira: null, maxNaira: null, condition: [], inStock: false, sort: 'new' };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const SORTS = new Set<string>(SORT_OPTIONS.map((s) => s.value));
const CONDITIONS = new Set<string>(CONDITION_OPTIONS.map((c) => c.value));

function naira(v: string | undefined): number | null {
  if (!v || !/^\d{1,10}$/.test(v)) return null;
  return Number(v);
}

/** URL to filters. Anything unrecognised is dropped, so a hand-edited URL never breaks the page or the API call. */
export function parseFilters(sp: SearchParams): BrowseFilters {
  const sort = first(sp.sort) ?? '';
  const sub = first(sp.sub)?.toLowerCase() ?? '';
  let minNaira = naira(first(sp.min));
  let maxNaira = naira(first(sp.max));
  if (minNaira !== null && maxNaira !== null && minNaira > maxNaira) [minNaira, maxNaira] = [maxNaira, minNaira];
  const cond = (first(sp.cond) ?? '').split(',').filter((c): c is ProductCondition => CONDITIONS.has(c));
  return {
    q: (first(sp.q) ?? '').trim().slice(0, 80),
    sub: /^[a-z0-9]+(-[a-z0-9]+)*$/.test(sub) ? sub : null,
    minNaira,
    maxNaira,
    condition: [...new Set(cond)],
    inStock: first(sp.stock) === '1',
    sort: SORTS.has(sort) ? (sort as ProductSort) : 'new',
  };
}

/** Filters to a page URL query string. Defaults are left out so URLs stay short and shareable. */
export function toPageQuery(f: BrowseFilters): string {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.sub) p.set('sub', f.sub);
  if (f.minNaira !== null) p.set('min', String(f.minNaira));
  if (f.maxNaira !== null) p.set('max', String(f.maxNaira));
  if (f.condition.length) p.set('cond', f.condition.join(','));
  if (f.inStock) p.set('stock', '1');
  if (f.sort !== 'new') p.set('sort', f.sort);
  return p.toString();
}

/** Filters to the backend query. Naira becomes integer kobo here, nowhere else. */
export function toApiQuery(f: BrowseFilters, category: string | null, cursor?: string | null): string {
  const p = new URLSearchParams();
  if (category) p.set('category', category);
  if (f.sub && category) p.set('sub', f.sub);
  if (f.q) p.set('q', f.q);
  if (f.minNaira !== null) p.set('minPrice', String(f.minNaira * 100));
  if (f.maxNaira !== null) p.set('maxPrice', String(f.maxNaira * 100));
  if (f.condition.length) p.set('condition', f.condition.join(','));
  if (f.inStock) p.set('inStock', 'true');
  p.set('sort', f.sort);
  p.set('limit', String(PAGE_SIZE));
  if (cursor) p.set('cursor', cursor);
  return p.toString();
}

/** How many filters the shopper changed (the badge on the Filters button). Search text and sub category have their own controls. */
export function activeFilterCount(f: BrowseFilters): number {
  return (f.minNaira !== null || f.maxNaira !== null ? 1 : 0) + (f.condition.length ? 1 : 0) + (f.inStock ? 1 : 0) + (f.sort !== 'new' ? 1 : 0);
}
