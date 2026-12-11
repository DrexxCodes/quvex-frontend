'use client';

import { useZoomLock } from '@/hooks/use-zoom-lock';

/** Mounts the pinch-zoom lock once for the whole app (see hooks/use-zoom-lock.ts). Renders nothing. */
export function ZoomLock() {
  useZoomLock();
  return null;
}
