# Main — Five Portfolio Drafts: Plan & Agent Brief

This is the working brief for every agent building a draft in `/Users/khang/Documents/Coding/Portfolio`.
Read it fully before writing code, then read `README.md` and the shared files listed below.

**Draft 01, Ledger, is built and is the structural reference.**
Agents 2–5 replace nothing and build in parallel:

| Agent | Draft | URL | Folder | Status |
| --- | --- | --- | --- | --- |
| 1 | Ledger — editorial index | `/portfolio/ledger/` | `ledger/` | Built. Do not redesign. |
| **2** | **Board — bento board** | `/portfolio/board/` | `board/` | To build |
| **3** | **Lens — morphing glass** | `/portfolio/lens/` | `lens/` | To build |
| **4** | **Dial — radial instrument** | `/portfolio/dial/` | `dial/` | To build |
| **5** | **Folio — print spreads** | `/portfolio/folio/` | `folio/` | To build |

The hub at `/portfolio/` reads `shared/drafts.json` + the filesystem. It lists all five and automatically marks a draft **Ready / Open** as soon as its `<id>/index.html` exists. No registry edit is needed.

---

## 1. The owner's rules (non-negotiable)

1. **React.** Every draft is a React app in TypeScript, built by the existing Vite setup.
2. **Clean, but not dead simple or boring.** A clear layout idea, real typographic hierarchy, and a few deliberate details. No template-feeling landing page.
3. **Polished.** Pixel-level spacing, alignment, states, responsiveness, accessibility, no clipped text, no dead controls, no console errors.
4. **Somewhat interactive.** Interaction must help the visitor read, navigate, filter, or use the content. Keyboard accessible; every pointer interaction has a keyboard equivalent unless it is purely decorative.
5. **No AI slop — design and writing.**
   - Every element must serve a purpose. If it does not, remove it.
   - No filler slogans ("crafting digital experiences"), lorem ipsum, fake testimonials, fake metrics, invented achievements, emoji, decorative blobs, badge soup, generic gradient soup, glowing neon, fake terminals, custom novelty cursors, random easter eggs, or controls that do nothing.
   - Writing is limited to structural labels, concise control labels, and short, honest empty/loading/error states. The only sample prose lives in `shared/content/portfolio.json`.
6. **Modular and expandable.** Adding a work item, stack item, read, favorite, or whole section must not break the layout. Read from the shared content model; never hardcode content.
7. **Strictly neutral white / black / gray in both themes.**
   - Light: near-white/paper, near-black ink, neutral gray levels.
   - Dark: near-black, near-white ink, neutral gray levels.
   - No accent hue anywhere, including charts, icons, statuses, focus rings, illustrations, images, covers, artwork, and embeds. Apply `filter: grayscale(1)` to remote/local images and iframes.
   - Default to system theme, persist manual toggles with the shared `ThemeToggle` (key `main-theme`), and avoid a flash on load with the inline theme script.
8. **Die Grotesk, with correct hierarchy.**
   - Use the shared global font stack (`.ttf` files are **never** put in the repo or `dist/`; see §4).
   - Display: weight ~500, large optical size, tight leading, **normal letter spacing**.
   - Section headings: weight ~500, optical size smaller than hero.
   - Body: weight 400, comfortable measure (55–70ch) and line-height (1.45–1.6).
   - Labels: 10–12px, weight 500, uppercase with modest positive tracking (0.08–0.14em). Tabular numerals for dates, counts, times.
   - **The owner explicitly asked for normal character spacing on headers.** Never use negative `letter-spacing` on headings/display/large names. No squeezed tracking, no overlapping letters.
9. **Placeholder content, not blank holes.**
   - The owner changed the original "leave everything blank" instruction: every content slot must now show **example/placeholder text or sample assets** so no section feels empty.
   - Never use the owner's real GitHub, MAL, socials, city, email, or favorites. `shared/content/portfolio.json` is already filled with clearly marked sample content and `"sample": true`.
   - Keep the `Sample content` indicator visible while `sample === true` (Ledger's top bar is the reference). Do not invent new fake personal facts in components; only render what the shared content/hooks return.
   - Never replace the sample content with real personal data yourself.
10. **One polished portfolio per agent.** Finish your single draft to a shippable standard; do not build stubs or extra drafts.
11. **Never read, preview, or take inspiration from `Archived/`.** It contains the owner's old portfolios (`cool`, `minimal`, `motion`). They are moved out of the hub and must remain untouched and unlinked.
12. **Do not commit or push.** Leave working-tree changes in place. Git commands that only read are fine.

---

## 2. Content every draft must present

All five drafts cover the same content from the shared model, each in its own layout. The priority order guides emphasis, not omission.

### High priority
- **GitHub identity** — avatar and username. When `sample` is true the avatar is `shared/public/sample/avatar.svg` and the username is `your-handle`, with links pointing to generic sites. In real mode, `avatarUrl` falls back to `https://github.com/<username>.png?size=256`.
- **About** — 2–3 sentences. In sample content there is one generic paragraph; accept an array of paragraphs.
- **Stack** — programming languages, design apps, game-development software, tools. Groups have labels and flat item arrays; values flow and wrap naturally.
- **Work** — apps, extensions, websites, games, other projects. Each item has `kind`, `year`, `summary`, `tags`, `cover`, `links`. Type filters appear when more than one `kind` exists. Items with detail data expand.
- **GitHub activity chart** — contribution calendar from the shared snapshot. Sample mode reads a local sample snapshot; real mode reads the CI-generated snapshot. Show total, date range, hover/keyboard-readable day detail if practical, legend, source/update line, and loading/error/retry states. Never fetch real GitHub data in sample mode.

### Medium priority
- **Socials** — X, Discord, GitHub. X/GitHub link when a URL or handle is available; Discord gets a copy-to-clipboard action. Copy buttons confirm success accessibly.
- **Contact** — email with `mailto:` and copy action.
- **Based in** — general city/country (never an exact street address), live local time from the IANA timezone, and Open-Meteo weather from configured coordinates. Sample mode shows `Sample City, Exampleland`, real Tokyo time and Tokyo weather; the top-bar sample badge makes clear this is placeholder data.
  - Time: update at least every 30s; `Intl.DateTimeFormat` with configured timezone; show `—` when unconfigured/invalid.
  - Weather: use `useWeather`; show loading, ready, error + retry, and unconfigured states. No API key.

### Low priority
- **Favorite song (Spotify)** — real mode: a valid track URL renders the official Spotify embed (grayscale + "Open in Spotify"). Without a valid track URL, `title`, `artist`, `artwork`, and a link render a static track card (this is what sample mode uses).
- **Favorite reads** — books, articles, biographies with optional links; variable-length list.
- **Favorite anime** — from the owner's MyAnimeList in real mode, via the shared hook; grayscale covers, title, external link.
- **Favorite manga** — same, separate from anime.

### Sample vs real data (already implemented)

`"sample": true` in `shared/content/portfolio.json` means:

- `useGitHubActivity(username, true)` loads `shared/public/data/github-activity.sample.json` (deterministic 53-week sample, total 1,122).
- `useMalFavorites(username, true)` loads `shared/public/data/mal-favorites.sample.json` (six sample anime, six sample manga) with locally generated grayscale covers in `shared/public/sample/`.
- `useWeather` still calls Open-Meteo for the sample coordinates; if it fails, show the shared error + retry state.
- No calls are made to Jikan or the real GitHub activity file.
- The page displays a small `Sample content` marker. Never show sample data without that marker.

When the owner later sets `"sample": false`, the same components/hooks work with real data:

- `npm run sync:github` / CI writes `shared/public/data/github-activity.json` from GitHub GraphQL using `GITHUB_TOKEN` / `GH_TOKEN`.
- `useMalFavorites(username, false)` calls `https://api.jikan.moe/v4/users/{username}/favorites`, caches for 6h in `sessionStorage`, maps anime/manga, and returns error + retry.
- Valid Spotify track URLs use `https://open.spotify.com/embed/track/{id}`.

Do not add network requests in sample mode.

---

## 3. Repository architecture

```
/portfolio
├─ nav-page/                  hub app: index.html, main.tsx, Hub.tsx, hub.css (do not edit for a draft; served at /portfolio/)
├─ ledger/                    DRAFT 01 — every Ledger file lives here (entry, Ledger.tsx, CSS, components)
├─ board/                     DRAFT 02 — Agent 2 creates everything here
├─ lens/                      DRAFT 03 — Agent 3 creates everything here
├─ dial/                      DRAFT 04 — Agent 4 creates everything here
├─ folio/                     DRAFT 05 — Agent 5 creates everything here
├─ shared/                    Shared code + assets (read-only for draft agents)
│  ├─ content/portfolio.json  single content source (sample data)
│  ├─ content.ts, data.ts, theme.ts, ThemeToggle.tsx, icons.tsx
│  ├─ hooks/                  useWeather, useLocalTime, useGitHubActivity, useMalFavorites
│  ├─ styles/                 global.css, fonts.css (Die Grotesk stack)
│  ├─ drafts.json             five draft metadata entries (read by Vite; no edits needed)
│  ├─ env.d.ts                virtual:main-drafts type
│  └─ public/                 copied to the web root
│     ├─ favicon.svg
│     ├─ data/github-activity.json          real snapshot (empty until owner enables real data)
│     ├─ data/github-activity.sample.json   sample activity
│     ├─ data/mal-favorites.sample.json     sample favorites
│     └─ sample/                            sample avatar, covers, artwork
├─ scripts/sync-github.mjs
├─ Archived/                  old portfolios — untouched, never read, not linked
├─ vite.config.ts, tsconfig.json, package.json, package-lock.json
├─ README.md, plan.md
└─ .github/workflows/deploy.yml
```

### How a draft becomes ready

1. Create `<id>/index.html` (for example `board/index.html`) with its React entry.
2. Put every file for that draft inside `<id>/`: `index.html`, `main.tsx`, components, CSS, local helpers. All Ledger UI files live in `ledger/` as the example.
3. Vite automatically adds `<id>/index.html` as a build entry when the file exists. The hub's virtual registry (`virtual:main-drafts`) automatically marks it `ready` and enables the hub link on next load/build. Nothing else needs to change.
4. Deployed URLs become `https://fastdemo.github.io/portfolio/<id>/`. Never link to `/` or use root-absolute paths that omit the `/portfolio/` base.

### Per-draft entry requirements

- `<id>/index.html`:
  - `lang="en"`, UTF-8, viewport meta.
  - `<title>Main / <Name></title>`; meta description; `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` (Vite adds the `/portfolio/` base at build).
  - `<meta name="theme-color" content="#fafafa" />`.
  - Inline theme-init script before styles/body (copy from `ledger/index.html`) so `data-theme` is set before first paint.
  - `<div id="root"></div>` and `<script type="module" src="/<id>/main.tsx"></script>`.
- `<id>/main.tsx`: mount React in `StrictMode`, wrap in `<MotionConfig reducedMotion="user">`, import `../shared/styles/global.css` and your local CSS.
- Use paths that resolve inside your folder; imports from shared are `../shared/...` from `<id>/*.tsx` and `../../shared/...` from `<id>/components/*.tsx`.

### Shared API (read-only)

From `shared/content.ts`:

- `content: ProfileContent`
- `ProfileContent`, `WorkItem`, `WorkLink`, `StackGroup`, `SocialLink`, `ReadItem`, `DraftEntry`
- `filled(value): value is string`

From `shared/data.ts`:

- `BASE_URL` (`/portfolio/`), `withBase(path)` — internal links, local assets, data files.
- `assetUrl(value)` — accepts absolute `http(s)` URLs or local paths under `shared/public/` (for example `sample/avatar.svg`).
- `safeExternalUrl(value)` — returns a safe `http(s)` URL or `''`.
- `tidy(value)` — trims strings safely.
- `githubAvatarUrl(username, configuredAvatar)`, `githubProfileUrl(username)`.
- `handleWithAt(handle)`, `xProfileUrl(handle)`.
- `spotifyTrackId(value)` — accepts track URLs, `spotify:track:<id>` URIs, or bare IDs.

From `shared/hooks`:

- `useLocalTime(timeZone)` → `{ time, date, hour } | null`
- `useWeather(location)` → `{ state, retry }`; `state` is `unconfigured | loading | ready({ temperature, label, isDay }) | error`
- `useGitHubActivity(username, sample)` → `{ state, retry }`; `ready.data` has `total`, `from`, `to`, `generatedAt`, `weeks: ActivityDay[][]` (`date`, `count`, `level` 0–4)
- `useMalFavorites(username, sample)` → `{ state, retry }`; `ready.data` has `anime` and `manga`, each `FavoriteEntry[]` (`key`, `title`, `image`, `url`)

Other shared files:

- `shared/theme.ts` — `useTheme()`; `shared/ThemeToggle.tsx` — accessible light/dark toggle using shared `main-theme`.
- `shared/icons.tsx` — small monochrome SVG icons.
- `shared/styles/global.css` + `fonts.css` — reset, focus-visible, `.sr-only`, reduced-motion CSS, Die Grotesk stack. Import via your entry.

If something truly blocks you in shared code, write it in your final report instead of racing other agents on shared files. Do not edit `shared/`, `nav-page/`, `shared/content/`, `shared/drafts.json`, `vite.config.ts`, `package.json`, or `ledger/`.

### Fonts — licence workaround (important)

Die Grotesk is a commercial Klim Type Foundry face and the owner's licence does **not** permit publicly downloadable font files.

- No Die Grotesk binary is in this repository or in `dist/`.
- During `npm run dev`, a dev-only Vite plugin serves the locally purchased variable fonts from `DIE_GROTESK_DIR` (default `/Users/khang/Documents/DieGrotesk`) under a dev-only family. Do not copy those files anywhere.
- In production/preview, `fonts.css` uses `local()` to pick up an installed Die Grotesk, falling back to Helvetica Neue / Helvetica / Arial. The fallback is intentionally close and must still look polished.
- Never add `.ttf`, `.otf`, or `.woff2` font files to `shared/public/`, a draft folder, or CSS. Use the global body font stack.

---

## 4. The five drafts

Each has its own layout idea and feeling. Keep the idea specific; do not turn every draft into the same section list with a different skin. All five must cover every item in §2 and work in both themes, sample and real modes.

### Draft 01 — Ledger (built; folder `ledger/`)

Editorial index. Fixed identity spine on the left (avatar/username, about, stack, elsewhere/contact, based/time/weather) and numbered accordion chapters on the right (Work, Activity, Listening, Reading, Anime, Manga). Hairline rules, large Die Grotesk titles, paper/ink inversion, Motion height accordions, inline work expansion, filters, hover activity readout, grayscale cards. Class prefix `ldg-`.

Use it to understand the shared hooks, contact sheet, sample badge, and finish level. Do not redesign it.

### Draft 02 — Board (Agent 2; folder `board/`)

**Idea:** an asymmetric bento board where each content type gets a tile format that fits it. Crisp matte monochrome, thin rules, deliberate uneven spans, generous spacing. Not a wall of identical rounded cards and not a dashboard template.

**Suggested shape (adapt freely inside the idea):**

- 12-column desktop bento with mixed spans: identity + about (wide), work (large feature tile), activity (wide short tile), stack (compact), based/time/weather (compact), socials/contact (compact), listening (medium), reading (medium list tile), anime and manga (scrollable/longer grid tiles or expandable gallery tiles).
- All tiles visible in a composed composition at desktop; mobile becomes a single hand-ordered column without awkward gaps.
- Work tile shows the full work collection (filters + expandable rows) or expands/focuses to give it enough room. Do not hide content forever behind a tile that looks interactive but is not.
- Visual language: sharp/small radii, 1px ink rules, matte surface, occasional full-ink tile for contrast, large Die Grotesk tile titles, normal header spacing.

**Required interactions:** focused tile expansion via Motion shared layout (or a tile focus mode that opens to a readable, focus-managed panel), arrow-key/keyboard navigation where it is genuinely useful, work type filter + item detail, chart day readout, copy buttons, theme toggle. Every tile must fill its slot without fake content.

**Avoid:** generic equal-sized card grids, glass effects (Lens owns that), stacked rounded pills, dashboard KPI numbers, clutter. **Class prefix:** `brd-`. **QA focus:** no orphan gaps at 1024–1440, tile heights with real/sample datasets, mobile order.

### Draft 03 — Lens (Agent 3; folder `lens/`)

**Idea:** glassmorphism done in strict monochrome, with glass that morphs as you navigate. Frosted glass planes sit over a sculpted monochrome light field (soft grayscale light/shadow shapes, layered and slow) — clear glass in light mode, smoked glass in dark mode. No purple gradients, no neon glow, no glass cards on a plain gradient cliché.

**Suggested shape (adapt freely):**

- A spatial composition: an identity glass pane plus one large frosted "lens" pane that morphs/focuses the active section, with a compact glass navigation strip/dock of section stops (Identity/About, Work, Activity, Stack, Listening, Reading, Anime, Manga, Elsewhere/Based). Or a layered multi-pane layout where panes reposition and resize between sections. Choose one clear system rather than both.
- Background: procedurally or CSS/SVG-composed monochrome light field (soft caustics/light beams/blurred geometric relief) that shifts subtly with scroll/pointer; ensure text areas meet contrast AA and are not placed over noisy shapes.
- Glass: `backdrop-filter` with subtle translucent surface, 1px light/dark specular edge, restrained inset highlight, pointer-reactive highlight/refraction, theme-dependent tint. Must remain readable without backdrop-filter (fallback solid/near-solid surface).
- Empty/loading/error states appear inside glass panes with the same hierarchy.
- All content is reachable via the section navigation; no content is permanently hidden.

**Required interactions:** glass lens morph / section transitions using shared layout motion (`layoutId` or equivalent), pointer-reactive light/specular highlight (never required for comprehension), work filters/expansion, chart readout, copy, theme toggle. **Must support `prefers-reduced-motion` and `prefers-reduced-transparency`**, and degrade cleanly if backdrop-filter is unsupported. **Avoid:** colored glow, excessive blur on text, nested rounded cards, 3D tilt on every element. **Class prefix:** `lns-`. **QA focus:** contrast in both themes, Safari/Firefox fallbacks, GPU cost, mobile performance (reduce backdrop layers on small screens if needed), readable text at every section.

### Draft 04 — Dial (Agent 4; folder `dial/`)

**Idea:** a precise radial instrument. A large circular chapter dial (clock/watch/measuring-instrument geometry) paired with one focused reading pane. Monochrome, technical, calm; one screen that feels like a designed tool rather than a website menu.

**Suggested shape (adapt freely):**

- Center/left: circular dial with section stops positioned around the arc, numbered 01..N (identity/about, work, activity, stack, based, listening, reading, anime, manga, elsewhere). Central hub can hold the blank state/time/index mark (e.g. section number/name or local time).
- Selecting a stop rotates the indicator to it with spring physics and swaps the reading pane content with a short crossfade/slide. Active stop is clearly marked by more than color (position, line weight, number). Chapter titles are large normal-spaced Die Grotesk.
- Right/aside: reading pane for the selected section with all its content and interactions (work filters/expansion, activity chart, favorites grids, based/time/weather, socials/contact).
- Include previous/next controls and direct section list for accessibility; drag/wheel are enhancements, not the only way.
- Mobile: dial must not shrink into unusable tiny text. Switch to a vertical/horizontal index or a compact arc at top with a tap-friendly section rail; keep the instrument feel through geometry and numbering.
- Keyboard: arrow keys move between stops when dial/list has focus; Home/End; visible focus.

**Required interactions:** click + drag + wheel (when dial focused/hovered, without hijacking page scroll), arrow keys, spring rotation, crossfaded pane, all section-level interactions. **Avoid:** fake gauges, fake stats, unreadable tiny labels, scroll-jacking, overcomplicated nested rotations. **Class prefix:** `dl-` or `dial-`. **QA focus:** keyboard/focus order, reduced motion (rotation becomes instant/limited), touch targets (≥44px), content overflow in pane, 1024–1440 and mobile.

### Draft 05 — Folio (Agent 5; folder `folio/`)

**Idea:** print-inspired full-viewport spreads. A portfolio as a sequence of bold editorial sheets — huge Die Grotesk display type, alternating ink and paper panels, asymmetric anchored content, margins and rules like a well-set publication. Motion follows reading progress.

**Suggested shape (adapt freely):**

- A fixed chapter rail / progress indicator (section number + name) and vertically scrolling spreads. Each spread uses the viewport intentionally: oversized section title, content anchored in an asymmetric grid, occasional split ink/paper inversion.
- Suggested sequence: cover/identity + about → work (featured/horizontal strip or stacked editorial rows with details) → activity (ink panel) → stack → based (city/time/weather) → listening → reading → anime/manga (wide galleries) → elsewhere/contact.
- The cover must carry identity (avatar, username), about, and a clear cue to continue; do not waste the first viewport on an empty slogan.
- Work: horizontal scroll/drag strip or staggered editorial grid with inline expansion, plus filters if useful. Horizontal scrolling must be legal on touch/trackpad and obvious (counter, prev/next buttons, no trap). All items reachable via keyboard.
- Motion: scroll-linked progress, restrained reveals, parallax only if subtle; chapter rail updates as spreads enter. Clicking rail jumps smoothly (instant under reduced motion).
- Mobile: spreads become natural flowing sections; keep the editorial scale contrast and rail/progress without horizontal overflow.

**Required interactions:** chapter rail + progress, jump-to-chapter, work horizontal strip/expansion, chart readout, copy, theme toggle. **Avoid:** scroll-jacking, excessive pinned sections that trap users, unreadable giant type on mobile, decorative page numbers without purpose, generic editorial magazine copy. **Class prefix:** `fl-` or `folio-`. **QA focus:** scroll performance, mobile flow, horizontal strip keyboard/touch, reduced motion, both themes.

---

## 5. Design, motion, and accessibility baseline

- **Typography:** body uses inherited Die Grotesk stack + `font-optical-sizing: auto` from `global.css`. Do not import another display face. Use only Die Grotesk and the fallback already in global CSS.
- **Palette:** define local light variables and `[data-theme="dark"]` overrides on `:root` inside your draft CSS. Use neutral grays; check AA contrast for body and interactive text in both themes. Avoid pure decorative low-contrast text.
- **Palette ownership:** CSS is global once loaded, so prefix every custom property and class (for example `--brd-ink`, `.brd-*`) to prevent collisions with other drafts or the hub on client-side transitions. (Entries are separate pages, but unique names keep build CSS predictable.)
- **Base reset:** import `../shared/styles/global.css`; it provides reset, font stack, `.sr-only`, `::selection`, `:focus-visible`, reduced-motion CSS. Add your own reset only if needed.
- **Theme:** use shared `ThemeToggle`. Keep the inline head script; do not add a second theme key.
- **Imagery:** grayscale filter on all remote/local images, covers, avatars, Spotify iframe. No colored status indicators; use ink/fill, line weight, text, or glyphs.
- **Motion:** use `motion/react` (`MotionConfig reducedMotion="user"` already set). Prefer transform/opacity/height auto; purposeful durations (roughly 160–450ms micro, 350–600ms larger transitions). Don't animate everything on load. Honor `useReducedMotion()` for layout/height/rotation/scroll behaviors. Avoid scroll-jacking and long entrance delays.
- **Semantics:** one visually hidden or visible `h1` per page; sections with labelled headings; real `<button>`/`<a>`; accordions use `aria-expanded`/`aria-controls`; filter groups use `aria-pressed`; iframes have titles; charts have accessible summary labels and hover/readout text; copy actions confirm via `role="status"`/`aria-live`.
- **Focus:** visible focus ring on every control; opening panels shouldn't lose focus; dialogs/expanded tiles should manage focus if modal or reveal inline.
- **Responsive:** 320px minimum, test 360–390, 768, 1024, 1440. No horizontal page overflow. Long titles, many tags, long emails/URLs, zero/one/many items all wrap safely. Font sizes fluid via `clamp()`; avoid fixed heights around text.
- **States:** unconfigured → a designed `—`/placeholder frame; loading → calm skeleton or status text (no fake data); error → concise message + Retry via `retry()`; ready → content. In sample mode these still matter for weather/MAL failures.
- **Performance:** keep interactions GPU-friendly (transform/opacity), avoid continuous heavy JS work, lazy-load images (`loading="lazy"`), keep DOM count sane, no large unneeded dependencies. The existing dependencies are React 19, Motion 15, Vite 8, TypeScript 7.

---

## 6. Workflow for Agents 2–5

1. **Read first:** `plan.md`, `README.md`, `shared/content/portfolio.json`, `shared/content.ts`, `shared/data.ts`, `shared/hooks/*`, `shared/ThemeToggle.tsx`, `shared/styles/*`, `ledger/index.html`, `ledger/Ledger.tsx` (for how shared hooks/states are used), `ledger/ledger.css` (finish bar only — do not reuse its layout).
2. **Do not read `Archived/`.** Do not run tools against it.
3. **Own only your folder:** `board/`, `lens/`, `dial/`, or `folio/`. Do not edit other drafts, `ledger/`, `shared/`, `shared/content/`, `nav-page/`, `shared/drafts.json`, `vite.config.ts`, `package.json`, `plan.md`, or `Archived/`. If a dependency is missing, solve it with existing tools/CSS first; report blockers instead of editing shared files.
4. **Sketch the composition before coding.** Write your layout/architecture down in your own draft folder (e.g. `board/NOTES.md`) if helpful. Make sure every content type has a clear home.
5. **Build the entry and app** in `<id>/`:
   - `index.html` from the Ledger template with your name, description, theme script, `/favicon.svg`, `/<id>/main.tsx`.
   - `main.tsx` mounting React + MotionConfig + global CSS + local CSS.
   - Components and CSS in your big idea. Prefix classes.
   - Use shared `content`, `withBase`, `assetUrl`, `safeExternalUrl`, hooks, `ThemeToggle`. Show `Sample content` when `content.sample` is true.
   - Use all sections; no hardcoded sample data in components.
6. **Run and QA:**
   ```bash
   npm run dev -- --host 127.0.0.1 --port 4321
   # open http://127.0.0.1:4321/portfolio/<id>/  (dev serves local Die Grotesk)
   npm run typecheck
   npm run build
   npm run preview -- --host 127.0.0.1 --port 4322
   # open http://127.0.0.1:4322/portfolio/<id>/  (production/fallback font + built assets)
   ```
   - If another agent is editing another draft at the same time and `tsc`/build reports errors outside your folder, verify your folder has none and report the conflict; avoid changing their files. Work in a separate worktree only if your setup allows and the owner asks for it.
   - Check the hub: your draft now shows `Open`, link works, old archives are not listed.
   - Verify `/portfolio/Archived/...` was not modified; verify no Die Grotesk `.ttf/.woff2` files exist outside `Archived/`.
7. **Manual QA checklist:**
   - [ ] Light and dark themes both look finished; toggle persists across reload/navigation.
   - [ ] 390px, 768px, 1440px: no overflow, no clipped headings, no unreadable text.
   - [ ] Every section from §2 present and populated with sample content; sample marker visible.
   - [ ] Work filter/expansion works with mouse and keyboard; zero results / single kind handled.
   - [ ] Activity sample chart loads, shows 1,122 total and date range, hover/readout works, no real GitHub/Jikan requests in sample mode.
   - [ ] Weather/time work or show designed loading/error + Retry; sample city/timezone correct.
   - [ ] Listening, Reading, Anime, Manga all render sample content; repeated retry/error states look designed.
   - [ ] Copy buttons work and confirm; external links have `target="_blank" rel="noreferrer"`.
   - [ ] Keyboard-only pass: Tab order, Enter/Space, Escape if applicable, visible focus, no traps.
   - [ ] Reduced motion pass: interactions still work, motion suppressed/limited.
   - [ ] Zoom/text resize (200%) and long text wrapping behave.
   - [ ] No console errors/warnings, no 404s, no failed font requests in production.
   - [ ] Headings use normal letter spacing; no squeezed titles.
   - [ ] Design has no filler copy or purposeless decoration.
8. **Finish:** leave files uncommitted. In your final response report: draft folder/files, how the layout/interactions work, what you verified, and any remaining caveats. Do not modify `plan.md` or other drafts.

---

## 7. Archive and deployment facts

- `Archived/cool`, `Archived/minimal`, and `Archived/motion` were moved untouched. The hub no longer lists them; old `/portfolio/cool/` etc. return 404. Direct archive paths under `/portfolio/Archived/<name>/` still work because Vite copies `Archived/` verbatim into `dist/Archived/`.
- Deployment workflow `.github/workflows/deploy.yml` runs `npm ci`, `npm run build` (`sync-github` + `tsc --noEmit` + `vite build`), uploads `dist/` with `actions/upload-pages-artifact`, and deploys with `actions/deploy-pages`. It runs on pushes to `main`, manual dispatch, and a daily schedule.
- Do not commit or push unless the owner explicitly asks in the current conversation.
- Artifacts such as screenshots go under `OpenCode/screens/` (gitignored), never the repo root.
