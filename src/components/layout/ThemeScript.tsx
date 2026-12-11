/**
 * Runs before first paint so there is no light-to-dark flash. Rendered with `next/script` (beforeInteractive) in the root layout:
 * a raw <script> inside a component makes React 19 log "Encountered a script tag while rendering React component".
 */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('quvex-theme');var d=t==='dark'||((!t||t==='system')&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch(e){}})()`;
