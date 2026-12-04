'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../api';
import type { KeyTestReport, KeysInput, PaystackStatus } from '../types';
import { errorText, useAdminApi } from './use-admin-api';

export function usePaystack() {
  const { run, signedIn } = useAdminApi();
  const [status, setStatus] = useState<PaystackStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    run((t) => adminApi.paystack(t))
      .then(setStatus)
      .catch((e) => setError(errorText(e)));
  }, [signedIn, run]);

  const test = useCallback((keys?: Pick<KeysInput, 'publicKey' | 'secretKey'>): Promise<KeyTestReport> => run((t) => adminApi.testPaystack(t, keys)), [run]);
  const save = useCallback(
    async (keys: KeysInput) => {
      const next = await run((t) => adminApi.savePaystackKeys(t, keys));
      setStatus(next);
      return next;
    },
    [run],
  );

  return { status, error, test, save };
}
