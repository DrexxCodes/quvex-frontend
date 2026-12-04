import { api } from '@/lib/api';
import type { PublicSettings } from './types';

export const settingsApi = {
  /** Never cached: a toggle an admin just flipped must show on the next call. */
  public: (signal?: AbortSignal) => api<{ settings: PublicSettings }>('/settings/public', { cache: 'no-store', ...(signal ? { signal } : {}) }).then((r) => r.settings),
};
