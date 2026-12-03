import { describe, expect, it } from 'vitest';
import { activeFilterCount, DEFAULT_FILTERS, parseFilters, toApiQuery, toPageQuery } from '../src/features/catalog/filters';
import { moveItem } from '../src/features/catalog/reorder';
import { categoryFormSchema, suggestSlug } from '../src/features/catalog/schemas';

describe('parseFilters', () => {
  it('gives the defaults for an empty URL', () => {
    expect(parseFilters({})).toEqual(DEFAULT_FILTERS);
  });
  it('reads every filter and cleans the values', () => {
    expect(parseFilters({ q: '  iphone  ', sub: 'Android', min: '5000', max: '90000', cond: 'new,used,new', stock: '1', sort: 'price_asc' })).toEqual({
      q: 'iphone', sub: 'android', minNaira: 5000, maxNaira: 90000, condition: ['new', 'used'], inStock: true, sort: 'price_asc',
    });
  });
  it('drops anything invalid instead of breaking the page', () => {
    const f = parseFilters({ sort: 'cheapest', min: '-5', max: 'abc', cond: 'broken,used', sub: 'no spaces!', stock: 'yes' });
    expect(f).toMatchObject({ sort: 'new', minNaira: null, maxNaira: null, condition: ['used'], sub: null, inStock: false });
  });
  it('swaps a min above the max and takes the first value of repeated params', () => {
    expect(parseFilters({ min: '9000', max: '1000' })).toMatchObject({ minNaira: 1000, maxNaira: 9000 });
    expect(parseFilters({ q: ['first', 'second'] }).q).toBe('first');
  });
});

describe('query builders', () => {
  const f = { ...DEFAULT_FILTERS, q: 'galaxy', sub: 'android', minNaira: 1500, maxNaira: 80000, condition: ['new' as const], inStock: true, sort: 'popular' as const };

  it('page URLs leave defaults out and round trip', () => {
    expect(toPageQuery(DEFAULT_FILTERS)).toBe('');
    const qs = toPageQuery(f);
    expect(parseFilters(Object.fromEntries(new URLSearchParams(qs)))).toEqual(f);
  });

  it('API queries convert naira to integer kobo and scope the sub category to its category', () => {
    const p = new URLSearchParams(toApiQuery(f, 'phones'));
    expect(p.get('minPrice')).toBe('150000');
    expect(p.get('maxPrice')).toBe('8000000');
    expect(p.get('category')).toBe('phones');
    expect(p.get('sub')).toBe('android');
    expect(p.get('inStock')).toBe('true');
    expect(p.get('limit')).toBe('20');
    expect(new URLSearchParams(toApiQuery(f, null)).has('sub')).toBe(false); // the API rejects sub without a category
  });

  it('adds the cursor only when asked', () => {
    expect(new URLSearchParams(toApiQuery(DEFAULT_FILTERS, 'phones', 'abc')).get('cursor')).toBe('abc');
    expect(new URLSearchParams(toApiQuery(DEFAULT_FILTERS, 'phones')).has('cursor')).toBe(false);
  });

  it('counts changed filters for the badge', () => {
    expect(activeFilterCount(DEFAULT_FILTERS)).toBe(0);
    expect(activeFilterCount(f)).toBe(4); // price, condition, stock, sort
    expect(activeFilterCount({ ...DEFAULT_FILTERS, minNaira: 5 })).toBe(1);
  });
});

describe('moveItem', () => {
  it('moves without mutating the input', () => {
    const list = ['a', 'b', 'c', 'd'];
    expect(moveItem(list, 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(moveItem(list, 3, 0)).toEqual(['d', 'a', 'b', 'c']);
    expect(list).toEqual(['a', 'b', 'c', 'd']);
  });
  it('ignores moves that go nowhere or out of range', () => {
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 0, 2)).toEqual(['a', 'b']);
  });
});

describe('category form', () => {
  const ok = { name: 'Phones', slug: 'phones', description: '', icon: 'smartphone', imageUrl: '', isActive: true };
  it('accepts a good category and rejects bad slugs, names and icons', () => {
    expect(categoryFormSchema.safeParse(ok).success).toBe(true);
    expect(categoryFormSchema.safeParse({ ...ok, name: 'A' }).success).toBe(false);
    expect(categoryFormSchema.safeParse({ ...ok, slug: 'Bad Slug' }).success).toBe(false); // lowercased, but the space is still invalid
    expect(categoryFormSchema.safeParse({ ...ok, slug: 'double--dash' }).success).toBe(false);
    expect(categoryFormSchema.safeParse({ ...ok, icon: 'not-an-icon' }).success).toBe(false);
    expect(categoryFormSchema.safeParse({ ...ok, icon: '' }).success).toBe(true);
  });
  it('suggests the same slug the server would make', () => {
    expect(suggestSlug('Phones & Tablets')).toBe('phones-and-tablets'); // same as the backend slugify and the seed data
    expect(suggestSlug('  Home   Kitchen ')).toBe('home-kitchen');
  });
});
