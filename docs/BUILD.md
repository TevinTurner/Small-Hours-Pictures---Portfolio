# Build guide

How to get the site running on your computer, open it in VS Code, and put it online.

## 1. What you need (once)

- **Node.js 22.23.4 or newer** (Astro 7 needs at least this). Download the current LTS installer from nodejs.org and install it. Check it worked: open a terminal and run `node -v`. If it shows an older version (for example v22.14.0), `npm install` prints `EBADENGINE` warnings: install the newer Node, then run `npm install` again.
- **VS Code**, from code.visualstudio.com.
- Optional: the **Astro** extension for VS Code (search "Astro" in the Extensions panel). It colors the `.astro` files properly.

## 2. Open the project

Either unzip `small-hours-pictures.zip`, or clone the repo:

```bash
git clone https://github.com/TevinTurner/small-hours-pictures---portfolio.git
```

In VS Code: **File → Open Folder…** and pick the project folder. Open the built-in terminal with **Terminal → New Terminal**.

## 3. Install and run

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:4321 in your browser. The page reloads by itself every time you save a file. Stop it with `Ctrl + C`.

To see the opening slate again, open the site in a new tab or a private window (it shows once per visit, and only when the visit starts on the home page).

### About the `npm audit` warning
`npm install` reports 4 moderate issues in `css-what`, a library used by the SVG optimizer that Astro runs while building. They only matter when processing untrusted CSS or SVG during the build, and none of that code is sent to visitors: the live site is plain HTML and CSS. **Don't run `npm audit fix --force`.** It would downgrade Astro from 7 to 5 and break the site. The issue goes away when Astro updates that dependency; `npm update` picks it up then.

## 4. Build the finished site

```bash
npm run build
```

```bash
npm run preview
```

`build` writes the finished site into `dist/`. `preview` serves that folder at http://localhost:4321 so you can check it exactly as it will be online.

## 5. Put it online with Vercel (free)

1. Sign in at vercel.com with your GitHub account.
2. **Add New → Project**, pick `small-hours-pictures---portfolio`, and click **Import**.
3. Vercel detects Astro by itself. Leave the settings as they are and click **Deploy**.
4. You get a preview address like `small-hours-pictures.vercel.app`. Run the iPhone check (`docs/IPHONE-CHECK.md`) on it before you share it.
5. To use your own domain later: **Project → Settings → Domains**, then set `site` in `astro.config.mjs` to that address.

After that, every push to the repo's main branch updates the live site automatically, and every other branch gets its own private preview link.

## 6. Rebuilding the logo (only if you change it)

The logo is generated from the font outlines by a Python script:

```bash
pip install fonttools shapely
```

```bash
python3 brand/tools/build_lettering.py brand/logo
```

The site reads `brand/logo/logo-mono.svg` (header, on paper) and `brand/logo/logo-film.svg` (Production notes) directly, so a rebuilt logo shows up on the next `npm run build`. `ident.svg` is kept in `brand/logo/` but no longer used on the site.
