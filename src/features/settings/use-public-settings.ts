'use client';

import { useCallback, useEffect, useState } from 'react';
import { settingsApi } from './api';
import type { PublicSettings } from './types';

/**
 * The platform rules the seller flow depends on. Fetched on mount and again whenever the tab regains focus,
 * so an admin's toggle shows up without a reload. `refresh()` is for "ask once more right before acting".
 */
export function usePublicSettings() {
  const [settings, setSettings] = useState<PublicSettings | null>(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const s = await settingsApi.public();
      setSettings(s);
      setFailed(false);
      return s;
    } catch {
      setFailed(true);
      return null;
    }
  }, []);

  useEffect(() => {
    let live = true;
    settingsApi
      .public()
      .then((v) => live && setSettings(v))
      .catch(() => live && setFailed(true));
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    return () => {
      live = false;
      window.removeEventListener('focus', onFocus);
    };
  }, [refresh]);

  return { settings, failed, refresh };
}
