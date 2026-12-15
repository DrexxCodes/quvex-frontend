'use client';

import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { pad, placeCard } from './place';
import type { Box, TourOutcome, TourStep } from './types';

const WIDE_QUERY = '(min-width: 768px)';
const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia(WIDE_QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const isWide = () => window.matchMedia(WIDE_QUERY).matches;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The first element with this `data-tour` that is actually on screen (the menu sheet repeats the sidebar's items, and the sidebar is hidden on phones). */
export function findTarget(name: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

/** The steps that apply to this screen size and whose target is on the page right now. */
export function usableSteps(steps: TourStep[], wide: boolean): TourStep[] {
  return steps.filter((s) => (!s.when || (s.when === 'wide') === wide) && (!s.target || findTarget(s.target)));
}

interface Props {
  steps: TourStep[];
  onEnd: (outcome: TourOutcome) => void;
}

/**
 * The tour itself: a dimmed page with a hole cut around the element being explained, and a card beside it. Wide screens put the card next to the
 * element; phones pin it to the bottom and scroll the element into the space above. Keys: Right/Enter next, Left back, Escape skips.
 * A step whose element is not on the page (any more) is skipped, so a tour never points at nothing.
 */
export function TourOverlay({ steps, onEnd }: Props) {
  const wide = useSyncExternalStore(subscribeWide, isWide, () => true);
  const list = useMemo(() => steps.filter((s) => !s.when || (s.when === 'wide') === wide), [steps, wide]);

  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [box, setBox] = useState<Box | null>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [card, setCard] = useState({ width: 340, height: 200 });
  const cardRef = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  const step = list[index];
  const last = index >= list.length - 1;

  const go = useCallback(
    (to: number, direction: 1 | -1) => {
      setDir(direction);
      if (to >= list.length) return onEnd('done');
      if (to < 0) return;
      setIndex(to);
    },
    [list.length, onEnd],
  );

  // remember who had focus, give it back at the end
  useEffect(() => {
    opener.current = document.activeElement;
    return () => {
      if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
    };
  }, []);

  // viewport size
  useEffect(() => {
    const read = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);

  // card size (it changes with the text and the screen)
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    setCard((c) => (c.width === w && c.height === h ? c : { width: w, height: h }));
  }, [index, viewport.width, wide]);

  // point at this step's element: bring it into view, then follow it (scrolling, animations, layout shifts) until the step changes
  useEffect(() => {
    if (!step) return;
    const el = step.target ? findTarget(step.target) : null;
    if (step.target && !el) {
      // gone from the page: move on in the direction we were heading
      const t = setTimeout(() => (dir === 1 ? go(index + 1, 1) : index > 0 ? go(index - 1, -1) : go(index + 1, 1)), 0);
      return () => clearTimeout(t);
    }
    if (el) {
      const behavior = reducedMotion() ? 'auto' : 'smooth';
      if (wide) el.scrollIntoView({ block: 'center', inline: 'nearest', behavior });
      else {
        // phones: keep it below the sticky header and above the card
        const r = el.getBoundingClientRect();
        const bottomSafe = (cardRef.current?.offsetHeight ?? 220) + 28;
        if (r.top < 88 || r.bottom > window.innerHeight - bottomSafe) window.scrollBy({ top: r.top - 96, behavior });
      }
    }
    let raf = 0;
    let seen = '';
    const tick = () => {
      if (el && !el.isConnected) return go(index + 1, 1);
      const r = el?.getBoundingClientRect();
      const key = r ? `${Math.round(r.top)},${Math.round(r.left)},${Math.round(r.width)},${Math.round(r.height)}` : 'none';
      if (key !== seen) {
        seen = key;
        setBox(r ? { top: r.top, left: r.left, width: r.width, height: r.height } : null);
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
    // `dir` only matters when the element is missing, and `go` is stable per list
  }, [step, index, wide]); // eslint-disable-line react-hooks/exhaustive-deps

  // the new card takes focus, so a keyboard or screen reader user lands on it
  useEffect(() => {
    cardRef.current?.querySelector<HTMLElement>('[data-tour-next]')?.focus({ preventScroll: true });
  }, [index]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      e.preventDefault();
      onEnd('skipped');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(index + 1, 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(index - 1, -1);
    } else if (e.key === 'Tab') {
      // keep Tab inside the card
      const items = cardRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled)');
      if (!items?.length) return;
      const first = items[0]!;
      const end = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        end.focus();
      } else if (!e.shiftKey && document.activeElement === end) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  if (!step || typeof document === 'undefined') return null;

  const hole = box && step.target ? pad(box) : null;
  const spot = placeCard({ target: hole, card, viewport, ...(step.placement ? { prefer: step.placement } : {}) });
  // phones pin the card to the bottom (a step with no target sits in the middle, like on wide screens)
  const pinned = !wide && hole !== null;
  const cardStyle = pinned ? { left: 12, right: 12, bottom: 'max(0.75rem, env(safe-area-inset-bottom))' } : { top: spot.top, left: spot.left };

  return createPortal(
    <div className="fixed inset-0 z-[200]" role="presentation" onKeyDown={onKeyDown}>
      {/* swallows clicks, so nothing underneath is pressed by accident */}
      <div className={cn('absolute inset-0', hole ? '' : 'bg-black/60')} />
      {hole ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-2xl outline-2 outline-primary transition-[top,left,width,height] duration-300 ease-out motion-reduce:transition-none"
          style={{ top: hole.top, left: hole.left, width: hole.width, height: hole.height, boxShadow: '0 0 0 100vmax rgb(0 0 0 / 0.6)' }}
        />
      ) : null}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        className={cn(
          'absolute w-[min(22rem,calc(100vw-1.5rem))] rounded-panel border border-border bg-card p-5 text-card-foreground shadow-float',
          'transition-[top,left] duration-300 ease-out motion-reduce:transition-none',
          pinned && 'w-auto',
        )}
        style={cardStyle}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium text-muted-foreground" aria-live="polite">
            Step {index + 1} of {list.length}
          </p>
          <button type="button" onClick={() => onEnd('skipped')} aria-label="Skip the tour" className="tap -m-2 grid size-10 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <h2 id="tour-title" className="mt-1 text-lg font-semibold tracking-tight">{step.title}</h2>
        <p id="tour-body" className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.body}</p>

        <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
          {list.map((_, i) => (
            <span key={i} className={cn('h-1.5 rounded-full transition-all', i === index ? 'w-5 bg-primary' : 'w-1.5 bg-border')} />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          {last ? <span /> : <Button variant="ghost" size="sm" onClick={() => onEnd('skipped')}>Skip tour</Button>}
          <div className="flex items-center gap-2">
            {index > 0 ? (
              <Button variant="outline" size="sm" onClick={() => go(index - 1, -1)}>
                <ArrowLeft className="size-4" aria-hidden="true" />Back
              </Button>
            ) : null}
            <Button data-tour-next size="sm" onClick={() => go(index + 1, 1)}>
              {last ? 'Done' : 'Next'}
              {last ? null : <ArrowRight className="size-4" aria-hidden="true" />}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
