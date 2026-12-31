# Main

Portfolio hub and its React drafts, deployed to `https://fastdemo.github.io/portfolio/`.

## Layout

| path | what |
| --- | --- |
| `nav-page/` | React hub entry, app, and styles — served at `/portfolio/` |
| `ledger/` | Draft 01 — editorial index, served at `/portfolio/ledger/` |
| `board/`, `lens/`, `dial/`, `folio/` | Drafts 02–05 — bento board, morphing glass, radial instrument, print spreads |
| `mosaic/` | Draft 06 — Glass bento, one-screen monochrome glass tiles, served at `/portfolio/mosaic/` |
| `shared/` | Typed content, data hooks, theme, icons, global styles, Die Grotesk WOFF2 files, draft metadata, and `public/` assets |
| `scripts/` | Build-time data scripts |
| `Archived/` | `cool`, `minimal`, and `motion`, moved here untouched and not linked from the hub |
| `plan.md` | Shared brief for the drafts and agent rules |

Generated or local-only folders (`node_modules/`, `dist/`, `OpenCode/`, `.playwright-mcp/`) are gitignored.

## Commands

```bash
npm install
npm run dev          # http://127.0.0.1:4321/portfolio/
npm run build        # syncs GitHub activity, type-checks, builds dist/
npm run preview      # serves dist/ under /portfolio/
npm run typecheck
npm run sync:github  # refreshes the GitHub activity snapshot
```

The site is built with Vite as a multi-page React app. `base` is always `/portfolio/`, so use `withBase()` from `shared/data.ts` for internal links and local assets. Vite rewrites `nav-page/index.html` to `dist/index.html` for the hub and copies `shared/public/` to the web root.

## Content

All drafts share one source of truth: `shared/content/portfolio.json`.

It currently contains **sample placeholder content** (`"sample": true`) so every slot is filled and the layouts can be judged properly. The sample badge in the top bar disappears once you set `"sample": false`. Nothing in the sample file is real profile data.

| key | notes |
| --- | --- |
| `identity` | Display name, optional `avatarUrl`, and `github.username`. If `avatarUrl` is empty, the GitHub avatar URL is derived from the username. Local paths such as `sample/avatar.svg` resolve under `/portfolio/`. |
| `about` | Array of paragraphs. |
| `stack` | Groups with `label` and a flat `items` array. |
| `work` | Array of projects: `id`, `title`, `kind`, `summary`, `year`, `tags`, `cover`, `links`. Type filters appear automatically when more than one `kind` exists. |
| `socials` | X, Discord, GitHub rows. Leave `url` empty to derive X/GitHub URLs from the handle; Discord handles get a copy button. |
| `contact.email` | Rendered with a mail link and copy button. |
| `location` | General city/country, IANA `timezone`, and coordinates for Open-Meteo weather. |
| `favorites.song` | Spotify track URL enables the embed. Without a track URL, `title`, `artist`, `artwork`, and a Spotify link render a static card. |
| `favorites.reads` | Books, articles, biographies with optional links. |
| `favorites.mal.username` | MyAnimeList username used for anime and manga favorites. |

When replacing the sample content with real data, set `"sample": false`, clear the sample URLs, and replace `shared/public/data/github-activity.json` via `npm run sync:github` or CI. The files under `shared/public/sample/` are only used by the sample data and can be deleted once it is gone.

## Live data

- **GitHub activity** — `scripts/sync-github.mjs` fetches the public contribution calendar through the GitHub GraphQL API and writes `shared/public/data/github-activity.json`. It runs before every build (and daily through the deploy workflow). Set `GITHUB_TOKEN` or `GH_TOKEN` locally; CI uses the workflow token. The token never reaches the browser.
- **MyAnimeList** — anime and manga favorites use the public Jikan v4 `/users/{username}/favorites` endpoint (one request, cached for six hours in `sessionStorage`). No request is made while `"sample": true`; sample mode reads `shared/public/data/mal-favorites.sample.json` and `shared/public/data/github-activity.sample.json` instead.
- **Weather** — Open-Meteo current weather from the configured coordinates, cached for fifteen minutes. Time uses the configured IANA timezone.
- **Spotify** — track URLs render the official embed; no API key is needed.

All remote images and embeds are displayed in grayscale so the monochrome palette holds in both themes.

## Fonts and licence

Die Grotesk is a commercial typeface from Klim Type Foundry. The owner's licence covers web text use.

- The two official variable WOFF2 files supplied with the licence live in `shared/fonts/`: `die-grotesk-vf-roman.woff2` and `die-grotesk-vf-italic.woff2` (weights 100–900, optical sizes 6–42).
- `shared/styles/fonts.css` declares both `@font-face` rules as **Die Grotesk**; `shared/styles/global.css` applies that family to the hub and every draft, with Helvetica Neue / Helvetica / Arial as fallback. Vite bundles and fingerprints the fonts in `dist/assets/`.
- Only the official WOFF2 files belong here. Do not convert or add the desktop TTF/OTF files to the repo or `shared/public/`.

## Adding a draft

Each draft is self-contained in its own top-level folder (`ledger/` through `mosaic/`).

1. Create `<id>/index.html` and put every file for the draft inside `<id>/` (entry, components, CSS, local helpers).
2. That is all: Vite automatically adds `<id>/index.html` as a build entry when it exists, and the hub's `virtual:main-drafts` module marks it ready and links it. `shared/drafts.json` holds the six titles/descriptions and needs an entry for each draft.
3. Reuse `shared/` for content types, data hooks, theme handling, and small utilities; keep layout, styling, and interactions inside the draft folder.
4. Read `plan.md` for the full brief, per-draft directions, shared API, and parallel-agent rules.

## Archive

`Archived/cool`, `Archived/minimal`, and `Archived/motion` are preserved untouched. The hub no longer lists them and the old top-level URLs are gone. Their files are copied verbatim into `dist/Archived/` during the build so they remain directly reachable under `/portfolio/Archived/<name>/` if needed.

## Deployment

`.github/workflows/deploy.yml` installs dependencies, runs `npm run build`, uploads `dist/`, and deploys to GitHub Pages on pushes to `main`, manual dispatch, and a daily schedule.
