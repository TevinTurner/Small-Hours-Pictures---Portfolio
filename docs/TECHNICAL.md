# Technical notes

## Stack
- **Astro 7** (static output). Zero framework runtime: every page is plain HTML and CSS, plus one small inlined script (`src/scripts/site.js`) and two tiny inline scripts that run before first paint.
- **Plain CSS** with custom properties: `src/styles/global.css`. No Tailwind, no CSS-in-JS.
- **Fonts** self-hosted as Latin-subset WOFF2 (Caslon 25 KB, Hanken variable 31 KB) in `public/fonts/`, preloaded. No requests to Google.
- **Logo** inlined as SVG from `brand/logo/` via Vite `?raw` imports, so the film filter and the lit crossbar render and the letters inherit `currentColor`.

## Files
```
brand/                 logo source, fonts + licenses, logo build scripts
docs/                  spec and guides
public/                served as-is: fonts, grain.png, favicon.svg
src/data/              site.json, productions.json, resume.json  ← the content
src/components/        Header, Logo, Ident, EndCredits
src/layouts/Base.astro page shell: head, room light, grain, letterbox, scripts
src/pages/             index, shows/[slug], about, resume, colophon (Production notes), 404
src/scripts/site.js    the room's behaviour
src/styles/global.css  tokens + every style
```

## Behaviour (all progressive: with JS off, the site still works)
| Feature | How |
|---|---|
| Opening ident | `Ident.astro`. An inline script decides before paint: shown only if not seen this session (`sessionStorage['shp-ident']`) and not reduced motion. CSS keyframes run the build order (focus pull → stems draw down via `clip-path` → H + "ours" → crossbar "lamp on" → PICTURES). It then waits: an Enter button fades in at 2.6 s (focused on pointer devices). Click or tap anywhere, Enter, Space or Esc enters; scrolling doesn't. While it's up, page scroll is locked and the rest of the page is `inert`. Clips in `site.json` `reel` play muted behind the logo, one at a time with a 1.2 s crossfade every 6 s, under a dark vignette; they only load when the opening is shown and are unloaded on entry. Home page only, so direct links to other pages are never blocked. |
| Letterbox between pages | `site.js` intercepts same-origin link clicks, adds `lb-closing` (bars scale in, 520 ms), sets a session flag, then navigates. The next page's head script sees the flag, starts with `lb-closed`, and `site.js` removes it so the bars open. Skipped for new-tab clicks, downloads, same-page anchors and reduced motion; cleared on back-forward cache restores. |
| House lights / show light | `.room-light` (amber, top of page) and `.screen-light` (radial gradient of `--accent`). Show pages set `--accent` on `<html>` and `data-screen="on"`; `site.js` then adds `lights-down` + `screen-on` so the room dims into the show's color over 900 ms. Programme rows set `--accent` and the light position on hover/focus. |
| Title over poster | The show title crosses into the poster only when `poster` is set (`.has-poster` on the grid, 1024 px and up). Placeholder title cards get no overlap. |
| Trailer on hover | Any `.poster-frame[data-trailer]` with a `<video>` plays muted after a 300 ms held hover, only on fine pointers and never under reduced motion. |
| End credits | `IntersectionObserver` adds `.rolling` once at 35% visibility. |
| Grain | 160 px noise tile (`public/grain.png`), `mix-blend-mode: overlay` at 7%, moved in 8 steps per second. |

Only `transform`, `opacity`, `filter` and `clip-path` are animated.

## Accessibility
- Skip link, landmark elements, one `h1` per page, `aria-current` on the active nav link.
- Visible 2 px amber focus ring everywhere (`:focus-visible`).
- Text contrast ≥ 4.5:1 (`--faint` is for rules only; closed-door text uses `--closed`, 4.8:1).
- `prefers-reduced-motion`: no ident, no letterbox, static grain and title-card glow, credits shown still, 150 ms fades only.
- Nav links stay visible at every width (no hamburger, by decision); they fit down to 320 px.

## Test results (December 20, 2026, Chromium 1243 via Playwright, against `npm run preview`)
- **Layout:** 6 routes × 14 sizes (320 px phone to 2560 px desktop, incl. iPhone SE/15/16 Pro Max, Galaxy S, Pixel 7, iPad mini, iPad Pro landscape, 1280/1366/1536 laptops, 1920/2560 desktops, phone landscape) = 84 checks. No horizontal overflow, no element past the right edge, all nav links on screen, no tap targets under 24 px tall.
- **Console:** no errors (the only 404 logged is the deliberate missing-page test, which correctly serves `404.html`).
- **Keyboard:** Tab order is skip link → logo → About → Résumé → Contact → first show; focus ring visible on each.
- **Reduced motion:** ident hidden, grain animation `none`.
- **Opening (click to enter):** still up after 7 s, Enter focused, scrolling doesn't dismiss it, click and Enter key both enter, inert removed afterwards, not shown on reload or on the résumé page, hidden under reduced motion; test reel clips load and crossfade.
- **Lighthouse 12.8 (mobile and desktop presets; home, show page, résumé, About, Production notes):** Performance 100, Accessibility 100 (after the contrast fix), Best Practices 100, SEO 100. LCP 1.5 s on simulated mobile, 0.4 s desktop; CLS 0; TBT 0 ms.
- **Not tested here:** Safari / WebKit (not installable in the build environment) and Firefox. Use `docs/IPHONE-CHECK.md` on a real iPhone before launch.

## Known limits
- `site` isn't set in `astro.config.mjs` yet, so there's no canonical URL or sitemap until the domain is known.
- No social share image yet; add one with the first poster.
- Episode video playback isn't built yet (the `video` field is reserved); it comes with the first released episode.
