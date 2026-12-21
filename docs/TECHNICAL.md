# Technical notes

## Stack
- **Astro 7** (static output). Zero framework runtime: every page is plain HTML and CSS, plus one small inlined script (`src/scripts/site.js`) and two tiny inline scripts that run before first paint.
- **Plain CSS** with custom properties: `src/styles/global.css`. No Tailwind, no CSS-in-JS.
- **Fonts** self-hosted as Latin-subset WOFF2 in `public/fonts/` (about 115 KB in all): Courier Prime regular, bold and italic (the two upright weights are preloaded), Permanent Marker, Caveat. No requests to Google.
- **Texture** generated, not photographed: paper grain and fibers are SVG `feTurbulence` noise in CSS data URIs; stamp edges use one shared SVG filter (`#rough`, in `Base.astro`).
- **Logo** inlined as SVG from `brand/logo/` via Vite `?raw` imports (`logo-mono.svg` on paper; `logo-film.svg` on the dark card in Production notes).

## Files
```
brand/                 logo source, fonts + licenses, logo build scripts
docs/                  spec and guides
public/                served as-is: fonts, favicon.svg (clapperboard), favicon-32.png, apple-touch-icon.png (180 px), Tevin_Turner_Resume.pdf
src/data/              site.json, productions.json, resume.json  ← the content
src/components/        Header, Logo, Ident (opening slate), Slate, Stamp, EndCredits
src/layouts/Base.astro page shell: head, #rough filter, the sheet, scripts
src/pages/             index (call sheet), shows/[slug], about (crew file), resume, colophon (Production notes), 404
src/scripts/site.js    stamps, page changes, home slate, phone menu
src/scripts/player.js  screening room (episodes, trailer, video extras) and the lightbox
src/styles/global.css  tokens + every style
```

## Behaviour (all progressive: with JS off, the site works and the stamps are already down)
| Feature | How |
|---|---|
| Opening slate | `Ident.astro`. An inline script decides before paint: shown only if not seen this session (`sessionStorage['shp-ident']`) and not reduced motion. The slate drops in (0.7 s) with its arm raised; an Enter button fades in at 0.9 s (focused on pointer devices). Click or tap anywhere, Enter, Space or Esc: the arm claps shut (110 ms), the slate shakes, and the overlay lifts away (0.7 s). Scrolling doesn't enter. While it's up, page scroll is locked and the rest of the page is `inert`. Behind it, up to twelve pictures (series posters first, then `site.json` `openingStills`) fade in and out across the desk in shuffled order: a new one every 1.7 s, each held 5.2 s with a 0.9 s fade in and 1.2 s fade out, a random tilt of 3 to 7 degrees, at most four at once (two under 700 px wide). Each spot is picked away from the other prints and outside the measured slate and Enter button (plus room for the raised arm). Images only load when the opening is shown, and the cycle stops on entry. Home page only. |
| Stamps | `Stamp.astro` renders `[data-stamp]`. With JS on they start hidden (`.js` class set before paint); an `IntersectionObserver` adds `.thunk` (scale 1.9 → 1, 260 ms) at 60% visibility, delayed until the opening slate lifts. No observer or reduced motion: all shown at once. |
| Page changes | The top sheet is pulled off the pile and the next page is already underneath. Where the browser supports cross-document view transitions (`'onpagereveal' in window`: recent Chrome, Edge, Safari), CSS `@view-transition { navigation: auto }` does it. On `pageswap`, just before the browser pictures the old page, `site.js` moves the sheet into a fixed, screen-tall `.pull-frame` at exactly the spot it was showing (a same-height `.pull-stand` keeps the page its length, so Back returns to your spot; `pageshow` puts everything back). The frame (`view-transition-name: sheet-old`) is the only thing pictured on its own, so the picture is just the visible paper: screen-sized, cheap to move, never cut off. Its drop shadow is baked into that picture once rather than redrawn every frame. `::view-transition-old(sheet-old)` slides straight left (650 ms) above the new page, which does not move; nothing is morphed, so a new page always lands at its top (or at its `#section`). Elsewhere `site.js` does it by hand: it intercepts same-origin link clicks, slides the sheet off (`sheet-out`, 650 ms), sets a session flag and navigates after 560 ms; the next page fades up briefly (`sheet-in`, 250 ms). Smooth scrolling (`html.smooth`) is turned on only after `load`, so arriving at `/about#contact` jumps straight there while jumps within a page still glide. Both are off under reduced motion. Astro `prefetch` (all links, on hover or focus) starts loading the next page before the click. |
| Lived-in touches | All decorative, CSS and inline SVG, hidden in print. A fold crease (`.sheet::after` at 940 px, `z-index: -1` so it sits in the paper under everything on it); a dog-eared top-right corner (the corner is cut off `.sheet` with a `clip-path` polygon that reaches 140 px past the edges, so the real desk shows through and the page shadow survives; the folded flap is `.dogear` in `Base.astro`); a coffee ring on the home call sheet (`.coffee-ring`, multiply blend, kept inside the side margin); torn notepad strips behind the blue-pencil notes (`.scrap`, a `clip-path` polygon in `--torn`, with an offset copy as its shadow); re-stuck tape (a faint old mark and a lifting end) on the poster's left tape, the About photo and the home slate. `.sheet` has `overflow-x: clip` so decoration can never widen the page (`clip`, unlike `hidden`, keeps the Résumé page's sticky column working). |
| Desk | `Desk.astro`, behind the page, `position: fixed`, decorative (`aria-hidden`). Shown only from 1400 px wide (the cup from 1600 px). Walnut desk from layered SVG noise (fine pores, grain lines, colour bands, plank seams) at 3840 px wide so it never repeats sideways. Props are drawn in SVG with shading and blurred shadows cast down-right from a top-left lamp: coffee mug with a ring stain, the blue pencil, colour-negative film (holes cut through to the desk), a paper clip. Moving: two steam wisps (6 s) and the lamp glow (9 s), both off under reduced motion. Hidden in print. |
| Home slate | `site.js`. Once the slate is half in view (and after the opening has lifted), the arm lifts and claps shut once (0.9 s), with a small shake. None under reduced motion. |
| Projects section | Grouped by `kind`. **Short Series** (`kind: "Series"`): manila production folders in a grid, each with a typed tab, a sheet sticking out, the poster paper-clipped to the front (2:3, or 9:16 with `posterShape: "vertical"`; a blank print until a poster is set), the status stamp and the pitch; the whole folder is the link, and hover or focus lifts the print and swipes the highlighter over the title. **Tools** (`"Tool"`): manila equipment tags hung on a nail by a string ("Property of Small Hours Pictures", slate number in marker, title, pitch, stamp); they swing slightly on hover. From 700 px, Short Series and Tools sit side by side (about 2:1). **Workshop** (`"Hardware"`): while every item has status `workshop`, it shows only as a pencil note ("Workshop: lights off for now."); once one is ready it gets a section. Any other kind falls back to the ruled table. |
| Projects rows | Linked rows: the title's `::after` covers the whole row, so the row is the link. Hover/focus swipes a highlighter (the show's `accent`, else `--highlight`) across the title and shows "→". |
| Trailer and extras | `trailer` (YouTube link) adds a Watch the trailer button that opens the screening room for that one video. `extras` render as a contact sheet (`.contact-sheet`, not `.contact`, which is the About page's Contact section) under the episodes: video extras open in the screening room (no roll-on), picture extras in a lightbox `<dialog>`. Video prints are 9:16. A `collage` (2 to 9 `stills`) is laid out at build time by `pileLayout()` in `shows/[slug].astro`: a seeded random scatter (seed = title) where each photo lands about 0.6 of a print width from its nearest neighbour, then the pile is centred; positions are percentages of a 4:5 frame, so the same layout drives the thumbnail and the large pile in the lightbox (tap a photo for the single view, arrow keys, Back to the pile). An extra with `afterEpisode` is left out of the build until that episode is released. The old muted hover trailer is gone. |

Only `transform`, `opacity` and `background-size` are animated.

## Accessibility
- Skip link, landmark elements, one `h1` per page, `aria-current` on the active nav link (circled in blue pencil).
- Visible 2 px blue-pencil focus ring everywhere (`:focus-visible`).
- Text contrast on paper: ink 13.6:1, second ink 7.1:1, labels 5.6:1, stamp red 5.6:1, blue pencil 6.6:1. Highlighter is decoration behind ink.
- Slates are `role="img"` with a plain-language label; decorative tape is hidden from screen readers.
- `prefers-reduced-motion`: no opening slate, stamps already down, no sheet slides.
- Up to 760 px wide, the nav folds into a **Menu** button (hamburger icon plus the word). It drops a paper sheet with the links; `aria-expanded` and `aria-controls` are set; Esc closes it and returns focus to the button; a tap outside or on a link also closes it. Without JavaScript the links stay visible. From 761 px up the links are always visible.

## Test results (December 20, 2026, after the paperwork redesign; Chromium 1243 via Playwright, against `npm run preview`)
- **Layout:** 6 routes × 14 sizes (320 px phone to 2560 px desktop, incl. iPhone SE/15/16 Pro Max, Galaxy S, Pixel 7, iPad mini, iPad Pro landscape, 1280/1366/1536 laptops, 1920/2560 desktops, phone landscape) = 84 checks. No horizontal overflow, no element past the right edge, all nav links on screen, no tap targets under 24 px tall.
- **Console:** no errors (the only 404 logged is the deliberate missing-page test, which correctly serves `404.html`).
- **Keyboard:** Tab order is skip link → logo → About → Résumé → Contact → first show → footer links; focus ring visible on each.
- **Reduced motion:** opening hidden, every stamp visible.
- **Opening (click to enter):** still up after 7 s, Enter focused, scrolling doesn't dismiss it, click and Enter key both enter, inert removed afterwards, not shown on reload or on the résumé page, hidden under reduced motion.
- **Lighthouse 12.8 (mobile and desktop presets; home, show page, résumé, Production notes):** Accessibility 100, Best Practices 100, SEO 100 everywhere. Performance 100 on desktop; 98–100 on simulated mobile (the handwriting fonts arrive after first paint: LCP 1.4–2.0 s, CLS ≤ 0.023). TBT 0 ms.
- **Not tested here:** Safari / WebKit (not installable in the build environment) and Firefox. Use `docs/IPHONE-CHECK.md` on a real iPhone before launch.

## Known limits
- `site` isn't set in `astro.config.mjs` yet, so there's no canonical URL or sitemap until the domain is known.
- No social share image yet; add one with the first poster.
- Episode playback (`src/scripts/player.js`): released episodes with a YouTube link in `video` get Play links (plain links to YouTube without JavaScript). The screening room is a `<dialog>` (focus kept inside, Esc closes, focus returns). The YouTube IFrame API loads on the first Play, with the privacy-enhanced youtube-nocookie host. On end: an "Up next" card for 1.5 s, then `loadVideoById` on the next episode. If the browser blocks it from starting (Safari can), a note after 3.5 s asks the visitor to tap the video. Progress is kept in `localStorage['shp-watch:<slug>']` for the Continue button and cleared after the last episode. The frame is sized with container units so it stays 9:16 at any screen size.
