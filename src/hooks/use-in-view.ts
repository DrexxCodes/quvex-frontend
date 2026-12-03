'use client';

import { useCallback, useEffect, useRef } from 'react';

/**
 * Calls `onVisible` whenever the returned element scrolls near the viewport (infinite scroll sentinel).
 * Attach the returned ref callback to an empty element at the end of a list. Pass enabled=false to stop watching.
 */
export function useInView<T extends Element>(onVisible: () => void, enabled = true, rootMargin = '600px 0px') {
  const callback = useRef(onVisible);
  useEffect(() => {
    callback.current = onVisible;
  });
  const observer = useRef<IntersectionObserver | null>(null);

  return useCallback(
    (node: T | null) => {
      observer.current?.disconnect();
      observer.current = null;
      if (!node || !enabled || typeof IntersectionObserver === 'undefined') return;
      observer.current = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && callback.current(), { rootMargin });
      observer.current.observe(node);
    },
    [enabled, rootMargin],
  );
}
