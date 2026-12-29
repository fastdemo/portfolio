# Lens — Draft 03 (morphing glass)

## Idea

Glassmorphism in strict monochrome: frosted glass planes over a sculpted grayscale
light field (soft light shafts, caustic rings, one tilted frosted relief slab and a
fine grain). Clear glass in light mode, smoked glass in dark mode. One system:

- **Persistent identity pane** (top-left) + **glass section dock** (below it on desktop,
  sticky horizontal strip on narrow screens) + **one large frosted lens pane** that
  holds the active section.
- **Light field**: fixed, procedurally composed from CSS gradients only (no images, no
  colour). Layers drift slowly and shift a few px with a fine pointer; the lens pane's
  pointer sheen is restrained and never required for legibility.

## Section stops (10)

01 About · 02 Work · 03 Activity · 04 Stack · 05 Listening · 06 Reading ·
07 Anime · 08 Manga · 09 Elsewhere · 10 Based

Identity (avatar, display name, GitHub handle) lives permanently in the identity pane;
About is stop 01 in the lens pane.

## Motion

- Nav glass lens: shared `layoutId="lns-nav-lens"` glides between stops (spring).
- Section heading: shared `layoutId="lns-view-heading"` morphs width/position between
  sections (`AnimatePresence mode="popLayout"`).
- Section body: short wait-mode fade/slide (0.09s out, 0.22s in).
- Work rows expand with height auto; reduced-motion users get instant layout changes
  and opacity-only swaps (`MotionConfig reducedMotion="user"` + `useReducedMotion`).

## Glass + fallbacks

- `backdrop-filter: blur()`, gradient specular border, inset highlight, soft shadow.
- `@supports not (backdrop-filter)` → near-solid pane surface.
- `prefers-reduced-transparency: reduce` → solid panes, no sheen, no field.
- `prefers-reduced-motion: reduce` → no drift/parallax/sheen transitions, no spring.
- ≤1059px → single column, sticky horizontal dock, lower blur, fewer field layers.

## Files

- `index.html`, `main.tsx`, `Lens.tsx`, `lens.css`, `motion.ts`, `sections.ts`
- `lib/format.ts`
- `components/`: Field, Topbar, IdentityPane, SectionNav, AboutView, WorkView,
  ActivityView, StackView, ListeningView, ReadingView, FavoritesView, ElsewhereView,
  BasedView, CopyButton, Notice, EmptyState

## Data

All content comes from `shared/content/portfolio.json` + shared hooks
(`useGitHubActivity`, `useMalFavorites`, `useWeather`, `useLocalTime`). No hardcoded
content, no network calls added, sample marker shown while `content.sample === true`.
