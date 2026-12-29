# Dial — draft 04 notes

## Idea

A desktop instrument: one large circular chapter dial on the left, one focused reading pane on the right, filling one viewport. Monochrome, technical, calm. Every reading pane is the same sheet; only its contents change.

## Chapters (10 stops, 36° apart, clockwise from 12 o'clock)

| # | id | title |
| --- | --- | --- |
| 01 | about | About (identity + introduction) |
| 02 | work | Work |
| 03 | activity | Activity (GitHub calendar) |
| 04 | stack | Stack |
| 05 | based | Based (city, local time, weather) |
| 06 | listening | Listening (favorite song) |
| 07 | reading | Reading |
| 08 | anime | Anime (MyAnimeList) |
| 09 | manga | Manga (MyAnimeList) |
| 10 | elsewhere | Elsewhere (socials + contact) |

## Composition

Desktop (≥1024px), fixed viewport under a 56px top bar:

```
┌───────────────────────────────────┬──────────────────────────────────────────┐
│  stage: matte grid surface        │  pane: paper, scrolls internally         │
│                                   │                                          │
│          01 About                │  CHAPTER 02 / 10                         │
│     10 Elsewhere     02 Work      │  Work                                    │
│                                   │  App, Extension, Website, Game · 4 proj. │
│   09 Manga  ╭─────────╮ 03 Activity  ──────────────────────────────────────── │
│              │ needle  │          │  [All 04] [App 01] ...                   │
│   08 Anime   │ 02 Work │ 04 Stack │  ─────────────────────────────────────── │
│              │ 14:32   │          │  01  Example App        APP / 2026     + │
│   07 Reading ╰─────────╯ 05 Based  │  02  Example Extension  EXT / 2026     + │
│          06 Listening             │  ...                                     │
│                                   │                                          │
│  [← Previous] 02 / 10 [Next →]    │                                          │
│  Drag, scroll, or use arrow keys  │                                          │
└───────────────────────────────────┴──────────────────────────────────────────┘
```

- Dial geometry (percent of square): hub r 24% (index, chapter title, live local time), tick scale r 31% (120 ticks, major every 36°), stop stations r 36% (44px hit targets, 30px markers, labels outside). The needle is a short arrow starting at the hub, sweeping the scale and pointing at the active station.
- Dial-internal typography (hub, station labels/markers) is pinned to the instrument geometry in px/cqw so 200% text zoom in the page cannot break it; everything in the reading pane and chrome is rem/vw fluid.
- The needle is one `useSpring` MotionValue (stiffness 150, damping 18, mass 0.8) rendered by two layers that share it: the big dial and the mobile mini dial. Chapter changes take the shortest arc.
- Prev/next live in a bordered transport strip under the dial; chapter index sits between them.
- Chapter id is mirrored to the URL hash (`#work`) with `replaceState`; hash edits / hash navigation switch chapters. Selecting a chapter resets the pane scroll.

Mobile (<1024px):

```
┌─────────────────────────────────┐
│ Main / Dial 04  [Sample]  ☾     │ sticky top bar (56px)
│ ◔  CHAPTER 02 / 10       [←][→] │ sticky strip + mini dial
│    Work                         │
│ [01 About][02 Work][03 Activity]│ sticky numbered rail (scroll-x)
├─────────────────────────────────┤
│ CHAPTER 02 / 10                 │
│ Work                            │
│ ...pane content...              │
└─────────────────────────────────┘
```

The full dial is hidden on mobile; the sticky strip and rail keep numbering, position (mini dial) and transport within reach. Selecting a chapter while scrolled returns to the top of the fresh sheet.

## Interactions

- Dial: click a stop, drag the dial (pointer capture; live preview highlight + hub readout, snaps to nearest stop on release, pane swaps on release), wheel while over the dial (non-passive listener, 300ms step lock, pinch zoom passes through), arrow keys / Home / End when the dial or a stop has focus (all stops tabbable).
- Mobile: rail tabs (arrow keys / Home / End move selection + focus), prev/next buttons, scroll-into-view of the active tab.
- Pane: `AnimatePresence mode="wait"` crossfade/slide (instant under reduced motion), scroll reset on chapter change, `role="status"` live region announcing chapter changes.
- Work: type filters (`aria-pressed`) when >1 kind, expandable rows with Motion height animation; the `aria-controls` panel container stays mounted so the reference is always valid.
- Activity: calendar with hover + keyboard day readout (arrows, Home, End), loading skeleton grid, error + retry, unconfigured frame.
- Based: 24-hour local clock dial + live time, weather loading skeleton / ready / error + retry / unconfigured.
- MAL panels: loading skeleton tiles, error notice (opaque fetch errors normalised to a readable message) + retry, unconfigured/empty frames.
- Elsewhere: copy buttons with clipboard fallback and `role="status"` confirmation.
- Theme: shared `ThemeToggle` (`main-theme`), inline head script, no flash.

## Tokens (strictly neutral RGB-equal grays)

Light: paper `#fafafa`, stage `#f0f0f0`, surface `#ffffff`, ink `#0c0c0c`, muted `#5f5f5f`, faint `#8c8c8c`.
Dark: paper `#0a0a0a`, stage `#101010`, surface `#151515`, ink `#f3f3f3`, muted `#a4a4a4`, faint `#737373`.
All custom properties are `--dl-*`; all classes are `.dl-*`.

## QA artifacts

Screenshots and Playwright scripts live in gitignored `OpenCode/screens/dial/` and `OpenCode/dial-qa/` (not part of the draft).
