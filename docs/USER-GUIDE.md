# User guide

Everything you'll want to change lives in three small files in `src/data/`. You never need to touch the page code to add work.

## How changes go live: a preview branch per project

`main` is the live site: Vercel publishes whatever is on it. Nothing is edited on `main` directly.

For each new series, batch of episodes, poster, extra or other change:

1. **Branch.** Start a branch from `main` named for the work, e.g. `content/production-002` or `content/ep-03`. Site changes (design, code) use `site/<what>`.
2. **Add the content** on that branch: edit `productions.json` / `site.json` and put the files in `public/`, as described below.
3. **Preview.** Push the branch. Vercel builds a private preview link for it (shown on the pull request and in the Vercel dashboard). Check it on a phone and a computer: poster, synopsis, play buttons, extras.
4. **Merge.** Open a pull request into `main` and merge it once the preview looks right. The live site updates about a minute later.
5. **Undo, if needed.** Revert that pull request on GitHub; the site goes back to how it was before it.

One branch per project keeps each change easy to check, and easy to take back out on its own.

## Add or update a show: `src/data/productions.json`

Each show is one block. This is the placeholder that's live now:

```json
{
  "slate": "001",
  "slug": "production-001",
  "title": "Production No. 001",
  "status": "coming-soon",
  "kind": "Series",
  "year": "",
  "pitch": "In development. The first episode is in production.",
  "accent": "#F2C987",
  "poster": null,
  "trailer": null,
  "extras": [],
  "credits": [{ "role": "Created and directed by", "name": "Tevin Turner" }],
  "episodes": [
    { "number": 1, "title": null, "runtime": null, "status": "in-production", "video": null, "synopsis": null, "made": null }
  ]
}
```

What each line does:

| Field | What it does |
|---|---|
| `slate` | The production number shown in the projects list ("No. 001") |
| `slug` | The page address: `/shows/production-001`. Lowercase, dashes, no spaces. Don't change it after you've shared the link. |
| `title` | The show's title |
| `kind` | How it's shown in the projects list: `"Series"` → a manila folder with its poster, `"Tool"` → a hanging equipment tag under **Process** (today only "How I work"), `"Hardware"` → the Workshop (a pencil note while its status is `workshop`; taken off the site January 2, 2027, and it comes back when you add an entry). Any other word makes its own section in a ruled table (e.g. `"Film"` → **Films**). |
| `status` | Where it appears: `now-showing`, `coming-soon`, `post-production`, `planning` or `workshop`. Projects that aren't `now-showing` or `coming-soon` aren't linked yet and show their `door` text on the stamp (e.g. `"In planning"`); keep the two saying the same thing. For a tool that's being built, use `post-production` with `"door": "Being built"`. **Now Showing** appears on the home page by itself the moment one show has `now-showing`. |
| `pitch` | One line. Say what it is the way you'd tell a friend. |
| `page` | Tools only. `true` means the entry has its own page at `/tools/<slug>` (a file in `src/pages/tools/`), and its tag on the home page links to it whatever its status. "How I work" (P-01, `how-i-work.astro`) is the only one. Its title, pitch and stamp come from `productions.json`; the steps, roles and rules are lists at the top of the page file. |
| `accent` | The show's one color, picked from its poster. It's the highlighter that swipes across the show's title on the call sheet. Pick a light, bright color (black text sits on top of it). |
| `poster` | Path to the poster image, e.g. `"/shows/first-light/poster.webp"`. While it's `null`, the show page shows a taped "Poster coming soon" sheet. The same poster is paper-clipped to the front of the series' manila folder in the projects list. |
| `frame` | Series only: the shape the series is shot in, `"vertical"` (9:16, made for phones; the default) or `"wide"` (16:9, widescreen). One frame per series, chosen when it's set up, never mixed between episodes. It sets the label on the folder and the series page ("Vertical series · 9:16" or "Widescreen series · 16:9"), the shape of the screening room, the footage loop and the video extras. See **Vertical and widescreen series** below. |
| `posterShape` | Optional. Set to `"vertical"` for 9:16 key art instead of 2:3. Separate from `frame`: a widescreen series can still have a 2:3 poster. |
| `posterAlt` | A plain description of what's in the poster, for screen readers. |
| `trailer` | A YouTube link to the trailer. It's the first item in **Extras** and plays, with sound, in the screening room, in the series' frame (add `"trailerFrame": "vertical"` or `"wide"` if the trailer is cut in the other shape). Add `trailerLoop` and `trailerLoopStill` to use a silent loop from it at the top of the page (see **Footage loops**). |
| `extras` | Montages, behind-the-scenes clips, collages. See **Extras** below. |
| `process` | The series' **How it's made** section, under the episodes: a list of `{ "k": "The script", "v": "…" }` rows (label, then a sentence or two). Only what's true so far; leave it out to hide the section. Each episode's own `made` note stays as its footnote. |
| `credits` | Real credits only. Add a line per role. |
| `episodes` | One line per episode, in order. |

**Episode fields:** `title` (the title only, in title case, e.g. `"The Spare Key"`; the page adds the number and shows it as "Ep. 03 — The Spare Key"; see **Episode titles** below), `runtime` (e.g. `"2:41"`), `status` (`in-production`, `in-edit` or `released`), `video` (the episode's YouTube link; see **Episodes on YouTube**), `synopsis`, the episode summary shown right under the episode heading (until you add one it reads "Synopsis coming soon."), and `made`, the short "how it was made" note, shown as a small footnote under the synopsis. See `docs/PROJECT-NOTES-TEMPLATE.md` for how to write it.

### Adding the first real episode, step by step
1. Put the poster in `public/shows/<slug>/poster.webp` (WebP, about 1200 px tall, under 300 KB).
2. In `productions.json`, set `poster`, `posterAlt` and `accent`. The poster replaces the "Poster coming soon" placeholder on the show page and is taped to the page.
3. Update the episode: give it a `title`, `runtime`, set `status` to `"released"`, and write the `made` note.
4. Change the show's `status` to `"now-showing"`.
5. Run `npm run dev` and look at it. Then commit and push; Vercel updates the site.

### Adding a second series
Copy the whole first series block in `productions.json`, paste it after it, and change `slate` (`"002"`), `slug`, `title`, `pitch`, `accent`, `poster` and the episodes. It appears under **Series** on the home page automatically, with its own page.

### Renaming the placeholder
When the first series has a name, change `title`, `pitch` and (if you want a nicer address) `slug` all at once, before you share the link anywhere.

## Vertical and widescreen series

Every series is shot in one frame, set with `frame` on the show: vertical (9:16) or widescreen (16:9). The whole series stays in that shape, so the poster, the player and the promos stay consistent.

- **On the home page,** each folder says which it is, in small type under the title: "Vertical series · 9:16" or "Widescreen series · 16:9".
- **Once there are both kinds,** the Short Series shelf splits into two labelled rows, **Vertical** (9:16 · made for phones) and **Widescreen** (16:9 · made for a bigger screen), each with its own filing drawer. With only one kind there's one row and no extra headings. Nothing is hidden behind a filter, so every series is always in view. The call sheet's **Shooting** line follows too: "Vertical, 9:16", "Widescreen, 16:9", or "Vertical & widescreen", and so does the pencil note beside it ("made for phones", "made for a big screen" or "phones & big screens").
- **On the series page,** the top line reads "No. 002 · Widescreen Series · 16:9", the screening room becomes a wide screen for its episodes, and the footage loop at the top is shown 16:9.
- **Promos in the other shape:** a widescreen series usually has tall promo cuts for TikTok and Reels. If one goes in **Extras**, give it `"frame": "vertical"` and it plays on a tall screen with a tall print. The same works the other way.
- **The home sentence** in `src/data/site.json` says "Short dramas, made after midnight, and the AI tools behind them." (it said "Vertical dramas" until December 31, 2026), and `description` names both frames, so neither needs changing when a widescreen series goes up. A series' own `pitch` still says what that series is (Production No. 001: "A vertical short-drama series").

## The filing cabinet (when a section grows)

Each section of **The projects** (Series, Process, and any other `kind`) shows its **3 newest** on the desk. Once a section has a 4th, the older ones are filed in a drawer under it: a metal drawer front labelled, for example, "Series · 2 more filed". Opening it shows them as folder tabs, newest first, each linking to its page.

**Newest means listed later in `productions.json`.** Add each new project after the others of its kind and it goes on the desk; the oldest one on the desk moves into the drawer. Nothing else to set. To change how many stay out, change `ON_DESK` near the top of `src/pages/index.astro`.

## Contact links: `src/data/site.json`

```json
"contact": { "email": "", "linkedin": "", "instagram": "" }
```

LinkedIn is filled in (your choice, December 20, 2026); email stays off the site. Fill in anything else you want public. Anything left empty simply doesn't appear. Until at least one is filled in, the About page says "Contact details are on their way." The repo is public on GitHub, so whatever you put here is public too. The site never links to or mentions your GitHub (your choice, December 21, 2026).

- `email`: just the address, e.g. `"hello@yourdomain.com"`. Consider a studio address instead of your personal one.
- `linkedin` etc.: the full `https://` link.

The home page sentence is `sentence` in the same file. The part after ", and " is written over in red marker. The blue-pencil note under it is `note` (e.g. `"first episode coming soon"`); leave it empty to hide it.

## Footage loops: the opening and the top of a series page

The home page opens with a clapperboard, once per visit, and only when the visit starts on the home page (someone who lands on a show page or About and then clicks through to home goes straight to the call sheet). Under it, a handwritten "click the slate" ("tap the slate" on a phone). Clicking the slate, or anywhere, claps it, and the clap is the cut: the slate lifts and you're on the desk. Enter, Space, Esc, the down arrow or a scroll do the same. Skipped for anyone who has turned motion off.

**Behind the slate: your footage.** Once a released episode has a loop, it fills the screen, silent, with the slate in front of it. One film from each series, newest series first, at most four; with more than one, they take equal turns, cut hard from one to the next. The opening lasts one loop (at most 8 seconds) and then claps by itself. With no loops, it's the slate on the dark desk and it claps by itself after about 2.6 seconds. Posters never appear here; they live on the folders.

**At the top of the series page:** the newest loop takes the poster's place, playing silently while it's on screen, with one **Play** button under it. Until there's a loop, the poster (or the "Poster coming soon" print) shows instead. The trailer is the first item in **Extras**.

**To add a loop** (on an episode, a video extra, or the trailer with `trailerLoop` and `trailerLoopStill` on the show):

```json
{ "number": 1, "status": "released", "video": "https://youtube.com/shorts/…", "loop": "/loops/001-ep01.mp4", "loopStill": "/loops/001-ep01.jpg", … }
```

- Only from something **released**: a loop on an episode that isn't out yet is ignored, so nothing is spoiled.
- **6 to 8 seconds**, in the series' frame (9:16, or 16:9 for a widescreen series), no sound, cut so the end flows back into the start. Choose a moment that reads without words and keeps faces near the middle of the frame (the slate sits in front of the centre on a computer).
- **720 × 1280 (1280 × 720 for widescreen), H.264 MP4, under about 2 MB.** `ffmpeg -i in.mp4 -t 7 -an -vf scale=720:1280 -c:v libx264 -crf 28 -preset slow -movflags +faststart -pix_fmt yuv420p out.mp4` (use `scale=1280:720` for widescreen)
- `loopStill` is the first frame as a JPEG (`ffmpeg -i out.mp4 -frames:v 1 -q:v 3 still.jpg`): it shows while the clip loads, fills the blurred sides on a wide screen, and stands in for the clip when motion is turned off.
- Put both files in `public/loops/`.

### The circled link in the menu
The blue-pencil circle shows where you are: **About** on its page, **Projects** on any show page or tool page and while the projects list is on screen, and **Contact** while the contact section is on screen. At the very top of the home page nothing is circled. It works by itself; there's nothing to update when you add pages.

## Episodes on YouTube

Upload each episode to YouTube (public or unlisted both work), then paste its link into the episode's `video` field and set its `status` to `"released"`:

```json
{ "number": 1, "title": "The Night Shift", "runtime": "2:41", "status": "released", "video": "https://youtube.com/shorts/XXXXXXXXXXX", "synopsis": "…", "made": "…" }
```

Any YouTube link works (`youtube.com/watch?v=…`, `youtu.be/…`, `youtube.com/shorts/…`). The series page then shows a **Play Ep. 01** button under the poster and a **Play** link on each released episode. They open the screening room: a dark screen with the episode in a vertical frame, Previous and Next, and Close (or Esc). When an episode ends, an "Up next: Ep. 02" card shows for 1.5 seconds and the next episode plays. After the last released one, a card says "That's all for now." and names the next episode's status. A visitor who stops partway sees **Continue Ep. 03** next time. Nothing from YouTube loads until someone presses Play.

## Episode titles

Every series uses one standing format, so an episode has the same name in the script, on this site and in every post:

- **The title:** one to three words (four at most when it's a phrase someone says), taken from the episode itself, never giving away the turn, and different from every other title in the season. No numbers, "Part 2" or emoji inside it.
- **Script:** `# EPISODE 3: THE SPARE KEY`, the title in capitals.
- **This site:** the `title` field holds only the title, in title case (`"The Spare Key"`). The page shows "Ep. 03 — The Spare Key".
- **YouTube title:** `Series Title · Episode 3: The Spare Key`.
- **TikTok and Instagram:** the caption opens with that same line, then the hook in the same sentence.
- **Specials and recaps:** the same pattern with the kind in place of the number, e.g. `Series Title · Special: Snow Day`.

## Extras

Each series page can have an **Extras** section under the episodes, laid out like a contact sheet. It only appears once there's at least one extra. Add them to the show's `extras` list:

```json
"extras": [
  { "type": "video", "title": "Season montage", "video": "https://youtu.be/XXXXXXXXXXX", "runtime": "1:05", "thumb": "/shows/production-001/montage.webp" },
  { "type": "video", "title": "Behind the scenes: the rooftop", "video": "https://youtu.be/XXXXXXXXXXX", "afterEpisode": 3 },
  { "type": "collage", "title": "Episode 1 collage", "stills": [
      "/shows/production-001/ep1-a.webp",
      { "src": "/shows/production-001/ep1-b.webp", "alt": "Maya on the rooftop at night" },
      "/shows/production-001/ep1-c.webp"
  ] },
  { "type": "image", "title": "Character board", "src": "/shows/production-001/board.webp", "kind": "Board", "alt": "The four leads, side by side" }
]
```

- **Videos** (`"type": "video"`) play in the screening room, on their own (no rolling on). Their print takes the series' frame, like the episodes: 9:16, or 16:9 for a widescreen series. Add `"frame": "vertical"` or `"wide"` to a video cut in the other shape (a tall promo from a widescreen series, say); its print and the screening room follow it. `thumb` is optional: a frame from the video in the same shape (about 720×1280, or 1280×720 for wide). Without it, the print shows the title in marker. `runtime` is optional.
- **Collages** (`"type": "collage"`): list the separate stills (2 to 9) and the site piles them up: overlapping, each at its own tilt, some taped. The pile is the thumbnail; it's the same every time the site is built (rename the collage to shuffle it). Tapping it opens the pile large; tap any photo to see it on its own, then use Previous and Next (or the arrow keys), or **Back to the pile**. Stills are shown in the series' frame (9:16, or 16:9 for a widescreen series), so stills in that shape work best; `"frame"` on the collage changes it. Each still can be a plain path, or `{ "src": …, "alt": … }` with a description for screen readers.
- **Single pictures** (`"type": "image"`), like a character board: shown whole, and tapping opens them full size. `kind` is the small label under the title ("Picture" unless you set it).
- **`afterEpisode`**: the episode an extra spoils. The extra stays hidden until that episode is released, then shows "After Ep. 03". Leave it out for extras that spoil nothing.
- Put the files in `public/shows/<slug>/`. Keep each picture small: WebP or JPEG, about 1280 px on the long side and under 250 KB (a collage loads all its stills).

## How I work (the process page)

Beat Sheet, the studio playbook and Hardware came off the site on January 2, 2027 (your choice). One page, `/tools/how-i-work`, replaces them: you direct, Claude runs Higgsfield through its MCP, and the portfolio skill puts finished work on the site. Old links to `/tools/beat-sheet` and `/tools/studio-playbook` land there. The old pages are still in Git history. Keep the page true: if the process changes, change it, and the series' own `process` rows, together.

## No résumé page

The Résumé page and the PDF were removed on December 27, 2026 (your choice): each application gets its own tailored résumé, the About page's crew file has the essentials, and LinkedIn has the full story. Old links to `/resume` land on About. With the PDF gone, no email or phone number is on the site.

## No photo (About page)

There's no photo of you on the site, by your choice (December 27, 2026), so visitors judge the work, not the person. Where a photo would usually go, the About page has the handwritten line "AI by day. Short dramas after midnight." on a torn notepad strip. To change the line, edit it in `src/pages/about.astro`.

## Production notes: `src/pages/colophon.astro`

The page at `/colophon` explains how the site was made: the idea, the logo in three steps, the type, the colors, the motion and the build. It's linked from the About page and the end credits, not the top nav. The "Made with" line reads "Directed by Tevin Turner. Designed and built with Claude as studio partner." (your choice, December 20, 2026). If you change a color or font, update its entry here too.

## Things to keep true
- Only real work and real credits. Anything not ready stays a Coming Soon slot.
- One line per show. Let the work do the talking.
- The logo files in `brand/logo/` follow `brand/README.md`.
