# splash

The launch animation of the installed app. See `docs/CHANGELOG.md` for the story; this is how it fits together.

- `boot-script.ts`: inline script, runs before first paint. In an installed app the CSS already covers the screen (media query); the script sets `data-splash="on"` the first time per launch and `"off"` after that or for reduced motion. `?splash=1` previews it in a browser tab.
- `SplashScreen.tsx`: server-rendered markup with its own inline `<style>`. The effect removes it when the timeline ends or on tap.
- `splash-css.ts`: the whole timeline, as keyframes in an inline stylesheet string. Durations are CSS custom properties fed from `src/constants/splash.ts`.
- `QuvexQ.tsx` + `q-paths.ts`: the Q as vector paths. One group (`qs-zoom`) scales 60x around the centre of the Q's opening. A wall (page-coloured, opening cut out) takes over from the solid background the moment the zoom starts, which is what lets the home page show through the opening.

To change the look, edit the timings in `constants/splash.ts`; to change the Q, re-trace `public/brand/quvex-mark.png` into `q-paths.ts` (keep the opening centre in sync with `OPENING` and `transform-origin` in `splash.css`).
