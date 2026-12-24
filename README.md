# DEEN DESIGNS (`deendesigns.in`) Portfolio Monorepo

Static GitHub Pages deployment root (`CNAME` = `deendesigns.in`, `.nojekyll`) and source workspace for **Dinesh A (Deen)**, Game Designer and Visual Artist.

---

## Project directory structure

### 1. Primary 3D / 2D interactive studio (`3d-folio/` to root `/`)
- **`3d-folio/`** holds the Vite, React, TypeScript, and Three.js source application for the interactive 3D/2D studio workspace.
- **`scripts/sync-studio-dist.mjs`** copies `3d-folio/dist/` into the GitHub Pages publishing root (`index.html`, `404.html`, `visuals.html`, `visuals2d.html`, `contact.html`, `assets/`, `double-stats/`, favicons, `_redirects`, and isolated static routes).
- **Root SPA entrypoints**
  - `index.html` (`/`) opens the main 3D/2D interactive studio.
  - `visuals.html` (`/visuals`) and `visuals2d.html` (`/visuals2d`) open the visuals workspace presets.
  - `contact.html` (`/contact`) opens the contact view.
  - `404.html` handles GitHub Pages SPA fallback redirects.
  - `double-stats/` serves the interactive two-page Double Stats UI/UX showcase and living design system document (`/double-stats/showcase/`).
  - `assets/` holds built JS/CSS bundles and static media (`aistudio/`, `behance/`, `case-studies/`, `gallery/`, `mobile-stickers/`, `portfolio/`, `software-logos/`).

### 2. Dedicated sub-portfolios
- **`GameplayFolio/`** (with `GameplayFolio.html` redirect) is the standalone Game Design and Systems portfolio (`/GameplayFolio/`).
- **`dearting/`** (with `dearting.html`, `dear-ting/`, `dear_ting/` redirects) is the Senior Visualiser portfolio (`/dearting/`).
- **`visualdesigner/`** (with `visualdesigner.html` redirect) is the Universal Visual Designer portfolio (`/visualdesigner/`).
- **`dear_studio_monkeys/`** (with `dear-studio-monkeys.html`, `dear-studio-monkeys/` redirects) is a direct-URL page excluded from the main studio navigation.

### 3. Legacy case study archive
- Root `.html` pages (`home.html`, `work.html`, `visual-design.html`, `resume.html`, and 23 individual project pages such as `pro-football.html`, `death-race.html`, `toyland-tussle.html`, etc.)
- `dist/`, `site/`, and `cdn.myportfolio.com/` provide styles, scripts, and media for the archived static `.html` pages.
- `sitemap.json` and `sitemap.xml` hold site metadata and crawler URLs.

---

## Development and deployment commands

Run from the repository root:

```bash
# Start local 3D/2D studio dev server
npm run dev

# Type-check & run unit tests
npm run lint
npm test

# Build 3d-folio and sync production output into the GitHub Pages root
npm run build
```
