# Mosaic — Draft 06 (Glass bento)

## Idea

Seven frosted-glass modules arranged in one calm, asymmetric bento composition, floating over a
sculpted grayscale light field. Clear glass in light mode, smoked glass in dark mode. No navbar:
only a small `Main / Mosaic 06` link, a `Sample content` marker and the shared theme toggle sit
above the board.

## Desktop grid (12 columns × 3 rows)

```
identity ×4 (rows 1–2) │ work ×5 (row 1)         │ listening ×3 (rows 1–2)
                       │ activity ×5 (row 2)     │
stack ×3 (row 3)       │ based ×5 (row 3)        │ library ×4 (row 3)
```

The one-screen frame is active at `(min-width: 1120px) and (min-height: 640px)`. It fills
`100dvh`, caps the grid at 1580px, uses `minmax(0, …fr)` rows, and includes height-aware compact
rules for windows up to 800px tall. `1024px` widths deliberately use the flowing tablet layout.

Below 1120px (or shorter than 640px) the layout becomes a 6-column tablet bento using the same
tiles in a balanced arrangement, including a shared bottom row for Based & Contact and Library.
A container query stacks the Library cover fan when its tile column is narrow. Below 640px it is
a single column in reading order: Identity, Work, Activity, Listening, Stack, Based & Contact,
Library.

## Expanded glass sheet

- One `openId` state; one sheet at a time.
- Clicking any tile (or pressing Enter/Space on its hit-layer button) opens the sheet. Inline
  links, copy buttons and the weather retry sit above the hit layer, so they never open the tile.
- The sheet is portaled to `document.body`; `#root` becomes `inert` and the page is scroll-locked.
- Focus moves to the close button, is trapped inside the dialog, and returns to the originating
  tile after the exit animation completes. Escape, backdrop press, and the close button all close.
- Desktop (`morph` = width ≥1120px, height ≥640px, no reduced-motion preference): the sheet shares
  a Motion `layoutId` with its tile (`msc-morph-<id>`), so the clicked tile physically grows into
  the sheet and collapses back. The source drops its `layoutId` while a sheet is open.
- Tablet/mobile and reduced-motion: no shared layout; the sheet uses a short opacity/transform
  entrance (or opacity only under reduced motion) and behaves as a bottom sheet on phones.
- Expanded content scrolls only inside the sheet body; the header and close button stay put.

## Interactions

- **Work:** `aria-pressed` type filters with two-digit counts; inline-expanding project rows
  (`aria-expanded`), one open at a time, showing full summary, tags and external links.
- **Activity:** 53-week sample heatmap. Rest count animates with a local `CountUp`; expanded view
  renders every day as a roving-tabindex cell with month/weekday context, hover and arrow-key
  readout, `Less → More` legend, update line and error/loading/retry states.
- **Listening:** static sample track card; valid `spotifyTrackId()` URLs render the official
  lazy grayscale embed and an external link. Empty/missing artwork uses a designed disc frame.
- **Based & Contact:** live time and full local date from `Asia/Tokyo`, Open-Meteo weather with
  loading/error/retry, external social links, mailto, and copy buttons for Discord and email.
- **Library:** accessible `Reading / Anime / Manga` tablist with roving focus, arrow/Home/End
  keys and counts. Reading entries and MAL favorites (via shared hook) are fully shown; errors
  include one retry. The resting cover fan never shows fake covers.
- **Identity / Stack:** resting previews truncate thoughtfully; expanded views show every
  paragraph and every stack group/item.

## Motion and React Bits inspiration

No animation dependencies were added; Mosaic uses the repo's existing `motion` package.

1. **Glass morph** — Motion shared `layoutId` + `AnimatePresence` (desktop).
2. **Spotlight sheen** — React Bits `SpotlightCard`-style pointer highlight, reimplemented locally
   with delegated `pointermove` + CSS variables/rAF. Fine pointer only, disabled for reduced
   motion or reduced transparency, rendered beneath content at low alpha.
3. **CountUp** — React Bits `CountUp`-style rAF number animation, reimplemented locally with
   `Intl.NumberFormat('en-GB')`, tabular numerals and an instant value under reduced motion.

React Bits is MIT + Commons Clause; only the interaction ideas were adapted, in original code, for
this Vite + plain CSS draft. A one-time staggered tile rise (CSS, ≤ ~650ms) and the slow CSS light
field drift are the only other motion; both stop under reduced motion.

## Data

Everything comes from `shared/content/portfolio.json` and the shared hooks
(`useGitHubActivity`, `useMalFavorites`, `useWeather`, `useLocalTime`) plus shared helpers
(`assetUrl`, `safeExternalUrl`, `withBase`, `spotifyTrackId`, `githubAvatarUrl`, etc.). No content
values are hardcoded. In sample mode no GitHub or Jikan requests are made, the sample marker is
visible in the utility row and inside the open sheet, and GitHub sample links stay generic.

## Glass + fallbacks

- `backdrop-filter` with a light/dark gradient border, inset highlight, neutral shadow and sheen.
- `@supports not (backdrop-filter)` → solid tile/sheet surfaces, no sheen.
- `prefers-reduced-transparency: reduce` → solid surfaces, field hidden, sheen off.
- `prefers-reduced-motion: reduce` → static field, no tile rise, no sheen, no CountUp, no shared
  layout; sheet transitions become opacity-only/instant. `MotionConfig reducedMotion="user"` set
  in `main.tsx`.
- All artwork, covers, avatar and iframe use `filter: grayscale(1)`. All CSS colors are neutral.

## Files

- `index.html`, `main.tsx` — entry
- `Mosaic.tsx` — shell, shared hook calls, sheet state, focus restore, pointer field/sheen
- `widgets.ts`, `format.ts`, `motion.ts`, `icons.tsx` — local helpers
- `mosaic.css` — all `.msc-*` / `--msc-*` styles
- `components/` — `Field`, `UtilityBar`, `GlassTile`, `Sheet`, `CopyButton`, `CountUp`, `States`
- `components/widgets/` — rest + expanded views for the seven widgets
