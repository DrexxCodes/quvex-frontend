import { SPLASH } from '@/constants/splash';

/**
 * Runs before first paint (next/script beforeInteractive, like the theme script) so the splash covers the page from the very first frame.
 * In an installed app the CSS already covers the screen by media query; this script marks the launch "on" (first time) or "off" (already shown this launch,
 * or reduced motion), and never plays it in a normal browser tab. `?splash=1` previews it in a normal browser tab.
 */
export const SPLASH_BOOT_SCRIPT = `(function(){try{var d=document.documentElement,K=${JSON.stringify(SPLASH.storageKey)};var force=location.search.indexOf(${JSON.stringify(`${SPLASH.previewParam}=1`)})>-1;var app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;if(!force&&!app)return;if(!force&&(sessionStorage.getItem(K)||matchMedia('(prefers-reduced-motion: reduce)').matches)){d.dataset.splash='off';return}sessionStorage.setItem(K,'1');d.dataset.splash='on';new Image().src=d.dataset.theme==='dark'?${JSON.stringify(SPLASH.dark.uvex)}:${JSON.stringify(SPLASH.light.uvex)}}catch(e){}})()`;
