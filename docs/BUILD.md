# Build guide

How to get the site running on your computer, open it in VS Code, and put it online.

## 1. What you need (once)

- **Node.js 22 or newer.** Download the LTS version from nodejs.org and install it. Check it worked: open a terminal and run `node -v`.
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

To see the opening ident again, open the site in a new tab or a private window (it plays once per visit).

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

The site reads `brand/logo/logo-film.svg` (header) and `brand/logo/ident.svg` (opening ident) directly, so a rebuilt logo shows up on the next `npm run build`.
