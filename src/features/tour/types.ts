export type TourId = 'account' | 'store';
export type TourOutcome = 'done' | 'skipped';

export interface TourStep {
  /** The `data-tour` value of the element to point at. Leave it out for a centred card with no spotlight. */
  target?: string;
  title: string;
  body: string;
  /** Where the card prefers to sit on wide screens. It moves if there is no room. */
  placement?: 'top' | 'bottom' | 'left' | 'right';
  /** Only on wide (md and up) or only on narrow screens. Leave it out for both. */
  when?: 'wide' | 'narrow';
}

export interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}
