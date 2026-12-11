/** One source of truth for the PWA launch animation. The component hands these to the CSS as custom properties, and the boot script reads the keys. */
export const SPLASH = {
  /** sessionStorage flag: the animation plays once per app launch, not on every page load. */
  storageKey: 'quvex-splash',
  /** Add ?splash=1 to any URL to preview the animation in a normal browser tab. */
  previewParam: 'splash',
  words: ['Quality', 'Verified', 'Exchange'],
  /** All times in ms from the moment the splash is first painted. */
  t: {
    logoDur: 700, // full Quvex fades and settles in
    wordsAt: 800, // Quality / Verified / Exchange start sliding down from the top
    wordStagger: 140,
    wordDur: 560,
    collapseAt: 2300, // words leave, "uvex" tucks behind the Q, the Q glides to the centre
    collapseDur: 800,
    zoomAt: 3150, // the Q zooms in until its opening fills the screen and the home page shows
    zoomDur: 1000,
  },
  /** Safety margin after the zoom ends before the overlay is removed from the DOM. */
  tailMs: 120,
  light: { uvex: '/brand/quvex-uvex.png' },
  dark: { uvex: '/brand/quvex-uvex-light.png' },
} as const;

export const SPLASH_TOTAL_MS = SPLASH.t.zoomAt + SPLASH.t.zoomDur + SPLASH.tailMs;
