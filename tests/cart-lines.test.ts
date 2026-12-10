import { describe, expect, it } from 'vitest';
import { addLine, countItems, lineKey, normalizeLines, parseStoredLines, removeLine, setLineQuantity } from '../src/features/cart/lines';

const A = '11111111-1111-4111-8111-111111111111';
const V1 = '22222222-2222-4222-8222-222222222222';
const V2 = '33333333-3333-4333-8333-333333333333';

describe('cart lines', () => {
  it('the same choice is the same line, whatever order the options came in', () => {
    expect(lineKey(A, [V1, V2])).toBe(lineKey(A, [V2, V1]));
    expect(lineKey(A, [V1])).not.toBe(lineKey(A, [V2]));
  });

  it('adding the same choice adds quantities; a different choice is a new line', () => {
    let l = addLine([], { productId: A, quantity: 1, valueIds: [V1] });
    l = addLine(l, { productId: A, quantity: 2, valueIds: [V1] });
    l = addLine(l, { productId: A, quantity: 1, valueIds: [V2] });
    expect(l).toHaveLength(2);
    expect(l[0]!.quantity).toBe(3);
    expect(countItems(l)).toBe(4);
  });

  it('caps a line at 99 and a cart at 50 lines', () => {
    expect(normalizeLines([{ productId: A, quantity: 80, valueIds: [] }, { productId: A, quantity: 80, valueIds: [] }])[0]!.quantity).toBe(99);
    const many = Array.from({ length: 60 }, (_, i) => ({ productId: A, quantity: 1, valueIds: [`00000000-0000-4000-8000-${String(i).padStart(12, '0')}`] }));
    expect(normalizeLines(many)).toHaveLength(50);
  });

  it('setting a quantity below 1 removes the line', () => {
    const l = [{ productId: A, quantity: 2, valueIds: [] }];
    expect(setLineQuantity(l, lineKey(A, []), 5)[0]!.quantity).toBe(5);
    expect(setLineQuantity(l, lineKey(A, []), 0)).toEqual([]);
    expect(removeLine(l, lineKey(A, []))).toEqual([]);
  });

  it('a hand-edited or broken stored cart cannot crash the page', () => {
    expect(parseStoredLines(null)).toEqual([]);
    expect(parseStoredLines('not json')).toEqual([]);
    expect(parseStoredLines('{"a":1}')).toEqual([]);
    expect(parseStoredLines(JSON.stringify([{ productId: 'nope', quantity: 1 }, { productId: A, quantity: 'x' }, null, { productId: A, quantity: 2, valueIds: [V1, 'bad'] }]))).toEqual([{ productId: A, quantity: 2, valueIds: [V1] }]);
  });
});
