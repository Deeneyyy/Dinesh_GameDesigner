# DEEN DESIGNS (`deendesigns.in`) — Portfolio Monorepo

Static GitHub Pages deployment root (`CNAME` = `deendesigns.in`, `.nojekyll`) and source workspace for **Dinesh A (Deen)** — Game Designer & Visual Artist.

---

## Project Directory Structure

### 1. Primary 3D / 2D Interactive Studio (`3d-folio/` → Root `/`)
- **`3d-folio/`**: Vite + React + TypeScript + Three.js source application for the interactive 3D/2D studio workspace.
- **`scripts/sync-studio-dist.mjs`**: Syncs `3d-folio/dist/` into the GitHub Pages publishing root (`index.html`, `404.html`, `visuals.html`, `visuals2d.html`, `contact.html`, `assets/`, favicons, `_redirects`, and isolated static routes).
- **Root SPA entrypoints**:
  - `index.html` (`/`) — Main 3D/2D Interactive Studio
  - `visuals.html` (`/visuals`) & `visuals2d.html` (`/visuals2d`) — Visuals workspace preset entrypoints
  - `contact.html` (`/contact`) — Direct contact view entrypoint
  - `404.html` — GitHub Pages SPA fallback redirect
  - `assets/` — Built JS/CSS bundles and static media (`aistudio/`, `behance/`, `case-studies/`, `gallery/`, `mobile-stickers/`, `portfolio/`, `software-logos/`)

### 2. Dedicated Sub-Portfolios
- **`GameplayFolio/`** (with `GameplayFolio.html` redirect) — Dedicated Game Design & Systems portfolio (`/GameplayFolio/`)
- **`dearting/`** (with `dearting.html`, `dear-ting/`, `dear_ting/` redirects) — Senior Visualiser portfolio (`/dearting/`)
- **`visualdesigner/`** (with `visualdesigner.html` redirect) — Universal Visual Designer portfolio (`/visualdesigner/`)
- **`dear_studio_monkeys/`** (with `dear-studio-monkeys.html`, `dear-studio-monkeys/` redirects) — Isolated direct-URL page (intentionally unlisted from the main studio navigation)

### 3. Legacy Case Study Archive (Backward Compatibility)
- Root `.html` pages (`home.html`, `work.html`, `visual-design.html`, `resume.html`, and 23 individual project pages such as `pro-football.html`, `death-race.html`, `toyland-tussle.html`, etc.)
- `dist/`, `site/`, and `cdn.myportfolio.com/` — Styles, scripts, and media supporting the legacy static `.html` archive
- `sitemap.json` & `sitemap.xml` — Site metadata and crawler index

---

## Development & Deployment Commands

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
