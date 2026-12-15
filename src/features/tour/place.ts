import type { Box, TourStep } from './types';

export interface Placement {
  top: number;
  left: number;
  /** `center` means no side had room (or there is no target): the card sits in the middle of the screen. */
  side: 'top' | 'bottom' | 'left' | 'right' | 'center';
}

interface Input {
  /** The highlighted area (already padded), or null for a centred card. */
  target: Box | null;
  card: { width: number; height: number };
  viewport: { width: number; height: number };
  prefer?: TourStep['placement'];
  gap?: number;
  margin?: number;
}

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), Math.max(min, max));

/** Where to put the step card (wide screens). The preferred side first, then the others, then the middle of the screen. Pure, so it is tested. */
export function placeCard({ target, card, viewport, prefer = 'bottom', gap = 14, margin = 12 }: Input): Placement {
  const centre = (): Placement => ({ side: 'center', top: Math.round((viewport.height - card.height) / 2), left: Math.round((viewport.width - card.width) / 2) });
  if (!target) return centre();

  const maxLeft = viewport.width - card.width - margin;
  const maxTop = viewport.height - card.height - margin;
  const across = clamp(target.left + target.width / 2 - card.width / 2, margin, maxLeft);
  const down = clamp(target.top + target.height / 2 - card.height / 2, margin, maxTop);

  const spots: Record<'top' | 'bottom' | 'left' | 'right', { top: number; left: number; fits: boolean }> = {
    bottom: { top: target.top + target.height + gap, left: across, fits: target.top + target.height + gap + card.height <= viewport.height - margin },
    top: { top: target.top - gap - card.height, left: across, fits: target.top - gap - card.height >= margin },
    right: { top: down, left: target.left + target.width + gap, fits: target.left + target.width + gap + card.width <= viewport.width - margin },
    left: { top: down, left: target.left - gap - card.width, fits: target.left - gap - card.width >= margin },
  };

  const order = [prefer, 'bottom', 'top', 'right', 'left'].filter((s, i, a) => a.indexOf(s) === i) as Array<keyof typeof spots>;
  for (const side of order) {
    const s = spots[side];
    if (s.fits) return { side, top: Math.round(s.top), left: Math.round(s.left) };
  }
  return centre();
}

/** The padded highlight for a measured element. */
export const pad = (b: Box, by = 6): Box => ({ top: b.top - by, left: b.left - by, width: b.width + by * 2, height: b.height + by * 2 });
