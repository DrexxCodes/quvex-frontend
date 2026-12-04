import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api } from '../src/lib/api';

describe('api errors', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the details of a 402 so the fee sheet can show the amount', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: { code: 'PAYMENT_REQUIRED', message: 'Pay the upload fee', details: { amountKobo: 50_000 } } }), { status: 402 })));
    const e = await api('/x').catch((err) => err);
    expect(e).toBeInstanceOf(ApiError);
    expect(e).toMatchObject({ status: 402, code: 'PAYMENT_REQUIRED', details: { amountKobo: 50_000 } });
  });
});
