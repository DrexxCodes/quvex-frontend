'use client';

import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { SPLASH, SPLASH_TOTAL_MS } from '@/constants/splash';
import { QuvexQ } from './QuvexQ';
import { SPLASH_CSS } from './splash-css';

const t = SPLASH.t;
const vars = {
  '--t-logo': `${t.logoDur}ms`,
  '--t-words-at': `${t.wordsAt}ms`,
  '--t-stagger': `${t.wordStagger}ms`,
  '--t-word': `${t.wordDur}ms`,
  '--t-collapse-at': `${t.collapseAt}ms`,
  '--t-collapse': `${t.collapseDur}ms`,
  '--t-zoom-at': `${t.zoomAt}ms`,
  '--t-zoom': `${t.zoomDur}ms`,
  '--uvex-light': `url(${SPLASH.light.uvex})`,
  '--uvex-dark': `url(${SPLASH.dark.uvex})`,
} as CSSProperties;

/**
 * The launch animation of the installed app: Quvex -> Quality / Verified / Exchange -> the Q alone -> the Q zooms until its opening shows the home page.
 * It is plain server-rendered markup with its own inline <style>, driven by CSS keyframes, so it paints with the first bytes of HTML (before React, before
 * any stylesheet file) and runs on the GPU. In an installed app it is up by default (media query); the boot script only switches it off for a launch
 * that already played. This component removes it when it is over (or when it is tapped).
 */
export function SplashScreen() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.splash !== 'on') {
      const off = setTimeout(() => setGone(true), 0);
      return () => clearTimeout(off);
    }
    const done = setTimeout(() => {
      root.dataset.splash = 'off';
      setGone(true);
    }, SPLASH_TOTAL_MS);
    return () => clearTimeout(done);
  }, []);

  if (gone) return null;

  const skip = () => {
    document.documentElement.dataset.splash = 'off';
    setGone(true);
  };

  return (
    <div id="quvex-splash" aria-hidden="true" style={vars} onClick={skip}>
      <style dangerouslySetInnerHTML={{ __html: SPLASH_CSS }} />
      <div className="qs-bg" />
      <div className="qs-stage">
        <div className="qs-word">
          <div className="qs-uvex" />
          <div className="qs-q">
            <QuvexQ />
          </div>
        </div>
        <ul className="qs-words">
          {SPLASH.words.map((w, i) => (
            <li key={w} style={{ '--i': i } as CSSProperties}>
              <b>{w[0]}</b>
              {w.slice(1)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
