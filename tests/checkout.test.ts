import { describe, expect, it } from 'vitest';
import { createAttemptKeys } from '../src/features/checkout/idempotency';
import { toBody, validateForm } from '../src/features/checkout/schema';
import { EMPTY_FORM } from '../src/features/checkout/types';

const good = { ...EMPTY_FORM, name: 'Ada Obi', email: 'Ada@Example.com', phone: '0801 234-5678', address: '5 Main Road', city: 'Awka', state: 'Anambra' };

describe('checkout form', () => {
  it('accepts a complete form and cleans the phone number', () => {
    const r = validateForm(good);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.phone).toBe('08012345678');
  });
  it('says what is wrong, field by field', () => {
    const r = validateForm({ ...good, email: 'nope', phone: 'abc', address: '' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['address', 'email', 'phone']);
  });
  it('the request carries lines but never a price, and drops empty optional fields', () => {
    const r = validateForm(good);
    if (!r.ok) throw new Error('expected ok');
    const body = toBody('key-1', [{ productId: '11111111-1111-4111-8111-111111111111', quantity: 2, valueIds: [] }], r.value);
    expect(body.contact.email).toBe('ada@example.com');
    expect(body.delivery).toEqual({ address: '5 Main Road', city: 'Awka', state: 'Anambra' });
    expect(JSON.stringify(body)).not.toMatch(/price|total|kobo/i);
  });
});

describe('payment attempt keys', () => {
  it('a double tap reuses the key; a change makes a new one', () => {
    let n = 0;
    const keyFor = createAttemptKeys(() => `k${++n}`);
    expect(keyFor('cart-a')).toBe('k1');
    expect(keyFor('cart-a')).toBe('k1');
    expect(keyFor('cart-b')).toBe('k2');
    expect(keyFor('cart-a')).toBe('k3');
  });
});
