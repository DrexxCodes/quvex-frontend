'use client';

import { useEffect } from 'react';

/**
 * Stops pinch-zoom on phones. The viewport tag and `touch-action: pan-x pan-y` (globals.css) cover Android and recent iOS;
 * iOS Safari still honours its own `gesture*` events, so those are cancelled here, along with any two-finger touch move.
 */
export function useZoomLock() {
  useEffect(() => {
    const cancel = (e: Event) => e.preventDefault();
    const cancelPinch = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault();
    };
    const opts: AddEventListenerOptions = { passive: false };
    const gestures = ['gesturestart', 'gesturechange', 'gestureend'] as const;
    for (const g of gestures) document.addEventListener(g, cancel, opts);
    document.addEventListener('touchmove', cancelPinch, opts);
    return () => {
      for (const g of gestures) document.removeEventListener(g, cancel);
      document.removeEventListener('touchmove', cancelPinch);
    };
  }, []);
}
