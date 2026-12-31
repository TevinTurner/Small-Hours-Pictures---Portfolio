# Small Hours Pictures: Design Spec

> **Redesign, December 20, 2026: Production paperwork.** The site was rebuilt in this direction after you said the House Lights version didn't feel indie or custom (colors and overall polish). Section 12 below is the current visual system and replaces the colors, type and motion in sections 5–6. The site map, content model, voice, accessibility and device testing still apply.


**Status:** approved December 20, 2026; built on branch `claude/brand-identity`
**Concept:** *House Lights.* A small screening room after hours.
**Credit line:** Tevin Turner

Nothing below is built yet. Once you approve this spec and the logo, the build in step 3 follows it exactly.

---

## 1. The idea in one paragraph

You walk into a small screening room after everyone has gone home. The house lights are low, warm and amber. When you open a show, those lights dim, and the show's own color comes up from the screen and falls across the page, the way light from a screen falls on faces in a dark theater. The site feels like somewhere you've walked into, not a résumé you're scrolling. It should feel warm, a little lonely, and quietly confident.

**One rule rules every choice:** the only light in the room comes from the work. The interface stays dark and quiet. Anything bright is either the work or the way to it.

---

## 2. Research: what we're borrowing (principles, never layouts)

Source: One Page Love MCP (searched December 20, 2026). Recent (recent.design) loaded, but its pages list titles without descriptions, so it gave us nothing we could use. Awwwards blocks automated readers; screenshots from you are welcome later.

| Reference | What it does | The principle we take |
|---|---|---|
| GoodGoodGreat (goodgoodgreat.studio) | A near-black screen with one word, slightly out of focus, coming into focus | **The ident is a focus pull, not a flourish.** Our opening is one mark and one name coming into focus on warm black. |
| Ahmet Bugra Avcilar (ahm.et) | One plain sentence in the middle of a dark room, with the work orbiting around it | **One sentence does the introduction.** No headline, subhead and button stack. |
| La Coignardière (lacoignardiere.com), bueno.fyi | The whole site is an index: plain rows, no cards | **The programme is a list, not a card grid.** "Now Showing" and "Coming Soon" read like a cinema's printed programme. |
| Adam Ho (adamho.com) | Catalogue numbers and small metadata on every project | **Slate numbers.** Every project is "Production No. 001" and up, so even a placeholder looks deliberate. |
| Monolog (bymonolog.com) | A blurred photographic field behind huge type | **Out-of-focus light stands in for missing art.** Until there's a poster, the poster slot is soft light plus type, never a grey box. |
| Cibby (cibby.app) | Posters scattered at different depths around a centred serif line | **The future Lobby:** once real posters exist, they drift at three depths around one line of type. Not on day one. |
| Ayush Halder (thoughtsofayush.com) | Italic serif words dropped into a sans sentence | **Voice through type:** an italic Caslon word can carry the emphasis inside plain sans text. Use it sparingly. |

**Seen and rejected:** scrapbook or collage layouts (taped photos, stickers), cartoon mascots, glassy cards, the centred hero with three cards underneath, "Open to work" badges.

---

## 3. Site map (day one)

```
/                        Lobby: ident → one sentence → the programme
/shows/production-001    Production No. 001 (placeholder show page)
/about                   About, written like opening credits
```

**In the programme on the home page (one list):**

1. **Coming Soon:** Production No. 001 (live link)
2. **Post-Production:** The teaser cutter (a closed door: dimmed row, "In the edit")
3. **The Workshop:** Hardware (a closed door: dimmed row, "Lights off")

**Now Showing** stays hidden until it has its first finished series. Then it appears above Coming Soon automatically, driven by the data file.

**Top right on every page:** Projects · About · Contact (Résumé removed December 27, 2026). On tablets and computers the links are always visible. On phones (up to 760 px) they fold into a hamburger **Menu** button that drops a paper sheet with the links (your decision, December 20, 2026, replacing the earlier always-visible phone nav). Contact is a plain `mailto:` link plus whichever profiles you give me. No form, no back end.

**Footer:** end credits. A short, slow, centred roll: Directed by Tevin Turner · Small Hours Pictures · year · contact links. It rolls once when it scrolls into view, then stays still.

---

## 4. Page designs

### Lobby (home)
1. **Ident** (first visit per session only, 3 s, skippable with any key, click or scroll): warm black → "Small" fades up out of focus and pulls sharp → its two l's draw slowly down the screen → at the bottom they become the H, the crossbar sets, and "ours" fades in → "PICTURES" settles → hold → the house lights come up (a soft amber glow from the top of the page). The logo's own construction is the animation.
2. **One sentence**, Caslon, large: *"Short dramas made after midnight, and the tools I build to make them."* (draft; you approve the final wording)
3. **The programme** (section 3), set as a list: slate number · title · status · year. Hovering or focusing a row brings up that show's light behind the list.
4. **End credits** footer.

### Show page (one template for every show)
- **Letterbox open:** black bars slide away top and bottom (600 ms) as you arrive.
- **The house lights dim** to the show's accent color, which spreads from the poster as a soft radial glow at 12–18% strength.
- **Left column (desktop):** the poster in a 2:3 frame, or 9:16 for vertical key art.
- **The series' frame** (added December 31, 2026): each series is vertical (9:16) or widescreen (16:9). The label under the slate number says which, and the screening room, the top-of-page loop and video extras take that shape (see `TECHNICAL.md`). The poster's shape doesn't change with it.
- **Right column:** slate number, title (Caslon), the one-line pitch, a credits line, then **Episodes** in order. Each episode row shows the number, title, runtime and status. Under each episode: its **Episode synopsis**, always shown, then a small typed footnote, **How it was made**. Then the **Next episode** slot. (Changed December 21, 2026: the synopsis replaced the expandable "How it was made" panel, which became the footnote.)
- **Placeholder state (Production No. 001):** the poster slot shows a typographic title card ("Production No. 001" in Caslon on a slow, breathing glow) and an "In development" stamp in tracked capitals. Episodes list: "Episode 1 · In production". Synopsis: "Synopsis coming soon." Footnote: "How it was made: production notes are added once the episode is final." No fake credits, runtimes or numbers.
- **Phone:** one column. Title card first, then pitch, then episodes. The glow sits behind the title card only.

### About ("Opening credits")
Set like the first credits of a film: a centred tracked label ("WRITTEN AND DIRECTED BY") over a Caslon name, then your short bio in Hanken, then "Tools" and "Contact" as two credit blocks. Only facts you give me; I won't write any claims myself.

### Résumé (removed December 27, 2026)
Removed: tailored résumés go with each application; About and LinkedIn cover the rest.

### 404
"Reel not found." A dim room, the mark, and one link back to the Lobby.

---

## 5. Design tokens

### Color
| Token | Hex | Use | Contrast on bg |
|---|---|---|---|
| `--bg` projector black | `#120D0A` | Page background (brown-black, never blue) | n/a |
| `--surface` | `#1C1511` | Raised areas, the poster frame | n/a |
| `--paper` | `#EFE6D8` | Main text, titles | 15.6:1 |
| `--dim` | `#A39684` | Secondary text, metadata | 6.7:1 |
| `--faint` | `#6E6356` | Rules, closed-door rows, decoration only (never body text) | 3.3:1 |
| `--house` house light | `#F2C987` | The studio's own light: the mark, focus rings, active states | 12.4:1 |
| `--ember` | `#C9894A` | The edge of the glow, hover underline | 6.6:1 |
| `--show-accent` | per show | Set from the show's record; Production No. 001 uses `--house` | must be ≥ 4.5:1 if it's ever used for text |

**Logo:** the site uses `brand/logo/logo-film.svg` (the logo printed on film) on every dark page; the clean version is only for the favicon and small sizes.

**Halation** (the soft golden glow film gets around bright areas) is done with CSS: a blurred, low-opacity copy of bright elements in `--ember`, never a drop shadow.

**Grain:** a small noise texture tile, animated in jumps of 8 steps per second at 6–8% opacity, and blended so it never washes out text. Static under reduced motion.

### Type
- **Display:** Libre Caslon Display, regular only. Titles, the one sentence, the title cards. Tight leading (1.02–1.1); large titles tracked −1%, spacing set by eye.
- **Text and UI:** Hanken Grotesk, 400 / 500. Body, menus, metadata.
- **Credits:** Hanken Grotesk 500, all capitals, tracked +0.32em, 11–13 px.
- Both are free under the SIL Open Font License, served from the site itself (no Google request), with only the Latin characters included to keep the files small.

| Step | Size (fluid) | Face |
|---|---|---|
| Title card | clamp(56px, 9vw, 132px) | Caslon |
| The sentence | clamp(32px, 4.6vw, 64px) | Caslon |
| Show title | clamp(40px, 6vw, 88px) | Caslon |
| Body | 17px / 1.55, max 62 characters per line | Hanken |
| Meta | 14px | Hanken |
| Credits | 12px caps +0.32em | Hanken |

Typography rules: curly quotes, real dashes and ellipses, no orphans in headlines (`text-wrap: balance`, then fixed by hand).

### Grid and spacing
- 12 columns, 24 px gutters, 6 vw outer margins on desktop; 4 columns and 20 px margins on phone.
- Spacing scale: 4 · 8 · 16 · 24 · 40 · 64 · 104 · 168. Most of the screen stays empty on purpose.
- One deliberate break: on the show page, once a show has real poster art, the title crosses well into the poster (about two columns). While the poster slot is a placeholder title card, the title stays in its own column, so the same words never sit on top of each other.

---

## 6. Motion

One easing for everything: `cubic-bezier(0.22, 0.61, 0.36, 1)` (a slow, even settle, no bounce). Speed limit: nothing moves faster than 1 screen-width per second.

| Moment | Trigger | Duration | What moves | Reduced motion |
|---|---|---|---|---|
| Ident | First visit per session | 2.8 s total; skippable | Mark blur 12px → 0, opacity; wordmark opacity | Skipped entirely; the page loads with the logo already in place |
| House lights up | After the ident | 1.2 s | Amber glow opacity at the top | Glow shown, static |
| Page change | Any internal link | 600 ms | Letterbox bars close, fade, then open (View Transitions API) | Simple 150 ms crossfade |
| Lights dim into a show | Show page load | 900 ms | Glow color shifts from house to show accent | Accent shown, static |
| Programme row hover/focus | Pointer or keyboard | 400 ms | That show's glow fades up behind the list | Instant, no fade |
| Trailer on hover | Hover held 300 ms (desktop only) | n/a | Muted video plays in the poster frame | Never autoplays; play button only |
| End credits | Footer enters view | 8 s, once | Credits roll up | Static |
| Grain | Always | 8 fps steps | Texture position | Static |

Only `transform`, `opacity` and `filter` are animated, so it stays smooth on an ordinary phone. No scroll-jacking.

---

## 7. Accessibility and performance

- Full keyboard use, with a visible focus ring (2 px `--house` with 3 px offset) and a "Skip to content" link.
- `prefers-reduced-motion` gets the still, composed version described above.
- Text meets WCAG AA (4.5:1). Every image gets real alt text, written from what's actually in the image.
- Video: muted by default, with captions file support built into the template.
- Performance budget: under 150 KB of JS on the home page (target: almost none, since Astro ships zero by default), fonts under 90 KB total, Lighthouse 95+ for performance, accessibility and best practices, and Largest Contentful Paint under 2 s on a mid-range phone.

---

## 8. Content model (how you add work)

Every project lives in one file: `src/content/productions.json`. Adding an episode means adding a few lines. Example (the placeholder):

```json
{
  "slate": "001",
  "slug": "production-001",
  "title": "Production No. 001",
  "status": "coming-soon",
  "kind": "series",
  "year": "2027",
  "pitch": "In development. First episode in production.",
  "accent": "#F2C987",
  "poster": null,
  "trailer": null,
  "credits": [{ "role": "Written and directed by", "name": "Tevin Turner" }],
  "episodes": [{ "number": 1, "title": null, "status": "in-production" }]
}
```

`status` drives where it shows up: `now-showing`, `coming-soon`, `post-production` or `workshop`. The Now Showing section appears on its own once anything is `now-showing`.

---

## 9. Voice

Short, human, specific. One line per show. Write the way you'd describe it to a friend at 2 a.m.

- Do: "First episode is in production. The poster comes when the cast does."
- Don't: "An immersive journey into elevated storytelling."
- Never: invented credits, clients, view counts or outcomes.

---

## 10. Build and delivery

- Astro (static), plain CSS with custom properties, and a little vanilla JS for the ident and hover glow. No framework runtime.
- Repo: `TevinTurner/small-hours-pictures---portfolio`. Hosting: Vercel (free), connected only when you say so.
- Tested with Playwright at every size below, checking layout, keyboard use, reduced motion and Lighthouse (see section 11).

---

## 11. Responsive layout and device testing

The site is fully responsive. The layout is built from fluid sizes, so there are no fixed "phone" and "desktop" versions that break in between. Four layout points:

| Range | Layout |
|---|---|
| Under 600 px (phones) | One column, 20 px margins. Show page: title card, pitch, then episodes. The ident is shorter. |
| 600–1023 px (small tablets, phones in landscape) | Two columns on show pages; the programme list gets more room. |
| 1024–1439 px (tablets in landscape, laptops) | The full 12-column layout. |
| 1440 px and up (desktops, big monitors) | The same layout, capped at 1600 px wide and centred, so lines never get too long. |

**Test sizes (screenshots at each, portrait and landscape where it applies):**

| Device class | Sizes |
|---|---|
| Small iPhone | iPhone SE: 375 × 667 |
| Standard iPhone | iPhone 15 / 16: 393 × 852 |
| Large iPhone | iPhone 16 Pro Max: 440 × 956 |
| Small Android | Galaxy S series: 360 × 780 |
| Standard Android | Pixel 7: 412 × 915 |
| Tablet | iPad mini: 768 × 1024; iPad Pro 11" landscape: 1194 × 834 |
| Laptop | 1280 × 800 (13" MacBook Air), 1366 × 768 and 1536 × 864 (common Windows laptops) |
| Desktop | 1920 × 1080, 2560 × 1440 |
| Edge case | 320 px wide (the narrowest phones and zoomed-in browsers) |

**What this testing covers and what it doesn't:** this build environment has Chrome's engine only, which is what Android phones and most laptops use. iPhones use Safari's engine, which can't be installed here. The tests check every iPhone size for layout, but the final Safari check happens on a real iPhone: you open the private Vercel preview link on your own phone before anything goes live. I'll give you a short checklist for that.
- Delivered as a ZIP plus `docs/BUILD.md`, `docs/USER-GUIDE.md` and `docs/TECHNICAL.md`.

---

## Things I need from you (can wait until the build)

- Contact email and the profiles to link (LinkedIn, Instagram, GitHub…).
- Your bio facts for About.
- Approval of the Lobby sentence, or your own words.


## 12. Production paperwork (current, approved December 20, 2026)

**The idea.** Small Hours Pictures is a one-person studio, so the site looks like the paperwork of a small shoot. **One rule:** everything on the page could have come out of a real production folder.

**Pages.**
- **Opening (home, once per visit):** a clapperboard, arm raised, held up in front of silent footage from released work (one film at a time, filling the screen), or on the dark desk until there's footage. Click the slate and it claps: the clap is the cut, and it lifts away. No Enter button; a handwritten "click the slate". Posters never appear here.
- **Home: the call sheet.** A ruled header (production co., director, call time "after midnight", shooting "vertical, 9:16", or "widescreen, 16:9" or "vertical & widescreen" once those series exist), the sentence typed with its last phrase in red marker, a blue-pencil note, a taped slate for the current production, and the programme as a ruled table: slate, title, rubber-stamped status, note.
- **Show page: the title page.** The newest footage loop taped to the page, with one Play button (the poster until there's a loop, a taped "Poster coming soon" print until there's a poster), the title typed in capitals, an "In production" stamp, credits, then the episodes as script headings ("EP. 01 — UNTITLED") each with its synopsis and a "How it was made" footnote. The next-episode line is in blue pencil.
- **About: the crew file.** Typed bio, then a ruled crew-list form, then contact.
- **Production notes, 404 ("Reel not found", stamped MISSING).**
- **Footer on every page:** the call sheet's ruled form again, ending "That's a wrap".

**Color.** Desk #26221C · Paper #ECE4D2 · Ink #1D1B17 (13.6:1) · Second ink #4F483D (7.1:1) · Labels #5E574B (5.6:1) · Stamp red #A32E25 (5.6:1) · Blue pencil #2B4C8C (6.6:1) · Highlighter #F2D46B, or each show's `accent`.

**Type.** Courier Prime for everything you read; Permanent Marker for the slate and anything written over; Caveat for blue-pencil notes, sparingly. Caslon lives only in the logo.

**Texture.** Paper grain and fibers from SVG noise; stamps get rough edges from one SVG displacement filter. No photos of paper.

**Motion.** Paper doesn't glide; things land. Stamps thunk down once when seen (0.26 s). Pages: the top sheet is pulled off the pile from where you were reading (0.65 s), with the next page already underneath. The opening slate claps once per visit; the one on the desk doesn't. Programme titles get a highlighter swipe on hover (0.32 s). Reduced motion: everything already in place.

**Unchanged.** Logo (the mono version on paper), content files, three-link nav, contact (LinkedIn only), accessibility targets, the 14-size device matrix.
