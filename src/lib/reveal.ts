/** The few parts of an element this needs, so it can be tested without a browser. */
interface Revealable {
  scrollIntoView(options?: ScrollIntoViewOptions): void;
  focus(options?: FocusOptions): void;
}

/**
 * Brings the thing that needs attention to the middle of the screen (clear of the sticky top bar and the floating
 * Buy bar) and moves keyboard focus there without a second jump. Phones only show a sliver of the page, so a message
 * rendered off-screen looks like "nothing happened". Shoppers who asked for reduced motion get an instant jump.
 */
export function revealForAttention(el: Revealable | null | undefined, focusTarget: Revealable | null = el ?? null): void {
  if (!el) return;
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  focusTarget?.focus({ preventScroll: true });
}
