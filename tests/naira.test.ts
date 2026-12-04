import { describe, expect, it } from 'vitest';
import { isMoney, koboToNairaText, nairaToKobo } from '@/lib/format';

describe('naira text to kobo', () => {
  it.each([
    ['5000', 500_000],
    ['5,000', 500_000],
    ['5000.5', 500_050],
    ['5000.50', 500_050],
    ['0.07', 7],
    ['19.99', 1999],
    ['0', 0],
    [' 12 ', 1200],
  ])('%s -> %i', (text, kobo) => expect(nairaToKobo(text)).toBe(kobo));

  it.each(['', 'abc', '-5', '1.234', '1e5', '5.5.5', '12345678901'])('rejects %j', (t) => expect(nairaToKobo(t)).toBeNull());

  it('has no float drift', () => expect(nairaToKobo('1.15')).toBe(115));
  it('isMoney allows empty, not junk', () => {
    expect(isMoney('')).toBe(true);
    expect(isMoney('99.9')).toBe(true);
    expect(isMoney('9x')).toBe(false);
  });
  it('round trips', () => {
    expect(koboToNairaText(500_000)).toBe('5000');
    expect(koboToNairaText(500_050)).toBe('5000.50');
    expect(koboToNairaText(7)).toBe('0.07');
    expect(koboToNairaText(null)).toBe('');
    for (const k of [0, 1, 99, 100, 123_456]) expect(nairaToKobo(koboToNairaText(k))).toBe(k);
  });
});
