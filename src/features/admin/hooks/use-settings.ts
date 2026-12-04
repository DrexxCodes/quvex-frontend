'use client';

import { useCallback, useEffect, useState } from 'react';
import type { PlatformSettings } from '@/features/settings';
import { adminApi } from '../api';
import { errorText, useAdminApi } from './use-admin-api';

/** The admin's settings. `save` sends only what changed and returns the server's merged copy, so the screen never drifts. */
export function useSettings() {
  const { run, signedIn } = useAdminApi();
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    run((t) => adminApi.settings(t))
      .then(setSettings)
      .catch((e) => setError(errorText(e)));
  }, [signedIn, run]);

  const save = useCallback(
    async (patch: Partial<PlatformSettings>) => {
      const next = await run((t) => adminApi.updateSettings(t, patch));
      setSettings(next);
      return next;
    },
    [run],
  );

  return { settings, error, save };
}
