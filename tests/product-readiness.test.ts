import { describe, expect, it } from 'vitest';
import { emptyForm, formErrors, formIssues, toPayload } from '@/features/product/form';
import { publishIssues } from '@/features/product/readiness';

const ready = { title: 'Ankara shirt', description: 'A lovely shirt made well', categoryId: 'c', priceKobo: 500_000, compareAtPriceKobo: null, trackQuantity: false, stockQuantity: null, media: [{ kind: 'image' as const, url: 'https://x/y.webp' }] };

describe('publish readiness', () => {
  it('is empty for a complete product', () => expect(publishIssues(ready)).toEqual([]));
  it('lists what is missing', () => {
    const f = publishIssues({ ...ready, title: 'ab', description: null, categoryId: null, priceKobo: 0, media: [] }).map((i) => i.field);
    expect(f).toEqual(['title', 'description', 'category', 'price', 'media']);
  });
  it('treats the placeholder title as missing', () => expect(publishIssues({ ...ready, title: 'Untitled draft' })[0]?.field).toBe('title'));
  it('needs stock only when tracking', () => {
    expect(publishIssues({ ...ready, trackQuantity: true })[0]?.field).toBe('stock');
    expect(publishIssues({ ...ready, trackQuantity: true, stockQuantity: 0 })).toEqual([]);
  });
  it('compare-at must beat the price', () => expect(publishIssues({ ...ready, compareAtPriceKobo: 500_000 })[0]?.field).toBe('compareAt'));
  it('a video alone is not a photo', () => expect(publishIssues({ ...ready, media: [{ kind: 'video', url: 'https://x/v.mp4' }] })[0]?.field).toBe('media'));
});

describe('form to payload', () => {
  it('an empty form is a valid draft with nothing to publish', () => {
    const f = emptyForm();
    expect(formErrors(f)).toEqual({});
    expect(toPayload(f)).toMatchObject({ title: '', priceKobo: null, description: null, categoryId: null });
    expect(formIssues(f).length).toBeGreaterThan(0);
  });
  it('converts money to kobo and drops blank variations', () => {
    const f = { ...emptyForm(), price: '5,000', compareAt: '7500.50', groups: [{ key: 'a', name: 'Size', required: true, values: [{ key: 'v', label: 'XL', adjustment: '1000', quantity: '', skuSuffix: '', imageUrl: '' }, { key: 'w', label: '  ', adjustment: '5', quantity: '', skuSuffix: '', imageUrl: '' }] }, { key: 'b', name: ' ', required: false, values: [] }] };
    const p = toPayload(f);
    expect(p.priceKobo).toBe(500_000);
    expect(p.compareAtPriceKobo).toBe(750_050);
    expect(p.variationGroups).toHaveLength(1);
    expect(p.variationGroups[0]?.values).toEqual([{ label: 'XL', priceAdjustmentKobo: 100_000, quantity: null, skuSuffix: null, imageUrl: null }]);
  });
  it('catches bad input', () => {
    const f = { ...emptyForm(), price: '5000', compareAt: '4000' };
    expect(formErrors(f).compareAt).toBeDefined();
    expect(formErrors({ ...emptyForm(), price: 'abc' }).price).toBeDefined();
  });
  it('catches duplicate options and empty groups', () => {
    const v = (label: string) => ({ key: label, label, adjustment: '0', quantity: '', skuSuffix: '', imageUrl: '' });
    const e = formErrors({ ...emptyForm(), groups: [{ key: 'g', name: 'Size', required: false, values: [v('M'), v('m')] }, { key: 'h', name: 'Color', required: false, values: [v('')] }] });
    expect(e.g0v1).toBeDefined();
    expect(e.g1).toBeDefined();
  });
});
