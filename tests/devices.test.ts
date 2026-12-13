import { describe, expect, it } from 'vitest';
import { describeDevice, lastActive } from '@/features/devices/lib/describe-device';
import { sha256Hex } from '@/features/devices/lib/sha256';

const CHROME_WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36';
const SAFARI_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const CHROME_ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36';
const EDGE_WIN = `${CHROME_WIN} Edg/139.0.0.0`;

describe('describeDevice', () => {
  it('names the browser and system', () => {
    expect(describeDevice(CHROME_WIN)).toEqual({ title: 'Chrome on Windows', kind: 'computer' });
    expect(describeDevice(EDGE_WIN).title).toBe('Edge on Windows');
    expect(describeDevice(SAFARI_IPHONE)).toEqual({ title: 'Safari on iOS', kind: 'phone' });
    expect(describeDevice(CHROME_ANDROID)).toEqual({ title: 'Chrome on Android', kind: 'phone' });
  });
  it('handles a missing user agent', () => expect(describeDevice(null).title).toBe('Unknown device'));
});

describe('lastActive', () => {
  const now = Date.parse('2026-12-13T12:00:00Z');
  it.each([
    ['2026-12-13T11:59:30Z', 'just now'],
    ['2026-12-13T11:30:00Z', '30 minutes ago'],
    ['2026-12-13T10:00:00Z', '2 hours ago'],
    ['2026-12-12T10:00:00Z', '1 day ago'],
  ])('%s', (iso, text) => expect(lastActive(iso, now)).toBe(text));
  it('is unknown without a time', () => expect(lastActive(null)).toBe('unknown'));
});

describe('sha256Hex', () => {
  it('matches the known digest of "abc"', async () => expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'));
});
