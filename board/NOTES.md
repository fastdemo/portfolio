# Board — bento board (Draft 02)

## Idea

A matte, ruled board of asymmetric plates. Each content type gets a tile format that fits it:

| Tile | Format | Desktop span | Ink |
| --- | --- | --- | --- |
| Identity + About | Oversized `@handle` hero + about | 7 | yes |
| Based | City, live time, weather | 5 | no |
| Work | Feature stage + filter tabs + project tab strip | 8 (rows 2–3) | no |
| Stack | Typographic spec sheet (label + items) | 4 | no |
| Listening | Track plate (artwork, title, link) | 4 | yes |
| Activity | Contribution calendar with day readout | 8 | no |
| Contact | Email + social index rows | 4 | no |
| Reading | Airy numbered list | 4 | no |
| Anime / Manga | Expandable cover galleries (3 at rest, all in focus) | 4 + 4 | no |

Row 5 = Reading (4) + Anime (4) + Manga (4). No orphan cells at desktop.

```
row 1  [ identity ............ 7 ][ based ...... 5 ]
row 2  [ work ................. 8 ][ stack .... 4 ]
row 3  [ work (cont.)            ][ listening 4 ]
row 4  [ activity ............. 8 ][ contact .. 4 ]
row 5  [ reading .. 4 ][ anime .. 4 ][ manga .. 4 ]
```

## Responsive

- `>= 1100px`: 12-column bento above.
- `640–1099px`: 6-column board — identity / based / work / (stack + listening) / activity / contact / reading / (anime + manga). DOM order matches visual order.
- `< 640px`: single column in the same order.

## Focus mode

Every tile except Identity has a `Focus` button. Activating it expands that tile to the full
board width via Motion `layout` and hides the other tiles. The same component instance stays
mounted, so internal state (work filter, selected project, chart day) persists. `Back to board`
or `Escape` returns; focus lands on the tile's focus button and the tile scrolls back into view.
Reduced motion disables the layout animation and smooth scroll.

## Interactions

- Work: type filters (`aria-pressed`), project tab strip (`role="tablist"`, roving tabindex,
  arrows/Home/End), stage swaps with a short crossfade.
- Activity: pointer hover readout + keyboard day navigation (arrows, Home/End) with a focused
  cell outline and live readout text.
- Anime/Manga: 3 covers at rest, `+N more` opens focus view with the full grid.
- Copy buttons for Discord handle + email confirm via icon swap + `role="status"`.
- Theme toggle uses shared `ThemeToggle` (`main-theme`).

## Files

- `index.html`, `main.tsx` — entry
- `Board.tsx` — page shell, hooks, focus mode, live region
- `components/*` — tile components
- `icons.tsx`, `motion.ts`, `format.ts`, `types.ts` — local helpers
- `board.css` — all styles prefixed `brd-` / `--brd-*`
