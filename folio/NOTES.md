# Folio — composition & architecture notes

Draft 05. A portfolio as a sequence of print-inspired, full-viewport spreads in ink and paper.
Class / token prefix: `fl-`.

## Spread sequence

| # | Spread | Surface | Composition |
| --- | --- | --- | --- |
| 00 | Cover | paper | Masthead line, oversized name, rule, then identity (avatar + GitHub handle), about, continue cue to Work |
| 01 | Work | paper | Head + filter row + counter/prev/next; horizontal jacket strip (cover, index, kind, year, title) with selected entry expanded in a large detail plate below |
| 02 | Activity | ink | Huge total, date range/readout, 53-week contribution calendar aligned to month and weekday labels, legend and source line |
| 03 | Stack | paper | `dl` rows: group label in a narrow column, large item words separated by slashes |
| 04 | Based | split paper / ink | Left: city, local time (live), timezone. Right (ink): weather value, condition, retry |
| 05 | Listening | ink | Mounted artwork plate beside track title, artist, Spotify embed or static link |
| 06 | Reading | paper | Numbered editorial list rows: title, author, type |
| 07 | Anime | paper | Wide 6-column poster gallery |
| 08 | Manga | tint | Same gallery, staggered rhythm, on the tinted paper surface |
| 09 | Elsewhere | ink | Oversized email + copy, social rows (link or Discord copy), back to cover |

## Chrome

- Fixed top bar: `Main / Folio 05`, sample badge (when `sample`), shared `ThemeToggle`. Chrome type is px-fixed (still scales with browser zoom) so 200% text zoom on a 390px screen does not crowd the bar; content type is rem-fluid.
- Desktop (≥ 960px): fixed left chapter rail (`Contents`, dot + number + name per chapter, scroll-linked vertical progress track, current chapter readout). Rail width scales with rem so 200% text zoom does not clip labels.
- Mobile (< 960px): fixed horizontal chapter strip under the top bar (scrollable, active underlined, auto-centred) plus a scroll-linked 2px progress line under the top bar.
- `main` is offset by rail (desktop) and top chrome (both) so every spread fills the viewport below the chrome; `scroll-margin-top` matches the chrome.
- Rail / cover / back-to-cover navigation uses a short eased scroll (320–700ms, interruptible by wheel/touch/keys) that lands exactly under the chrome; it becomes an instant jump under `prefers-reduced-motion`. Focus moves to the target spread (`tabIndex={-1}`) and the hash is updated with `replaceState`.

## Surfaces & tokens

- Semantic local tokens (`--s-bg`, `--s-fg`, `--s-muted`, `--s-rule`, `--s-rule-strong`, `--s-cell-0..4`) default to paper values on `.fl`.
- `.fl-spread--ink` / `.fl-ink-scope` remap the same tokens to inverted values. In light theme, ink panels are black with light text; in dark theme they flip to light panels with dark text. Fine for paper/tint in both themes.
- Monochrome only. All images/iframes get `filter: grayscale(1)`.

## Work interaction

- Filter by `kind` when more than one kind exists (`aria-pressed`).
- Jacket buttons (`aria-pressed`, `aria-controls`) select and expand the detail plate; the selected jacket gets a thick top rule and full-opacity cover.
- Prev/next buttons and ArrowLeft/ArrowRight/Home/End inside the strip move selection and focus.
- Native horizontal scroll (touch/trackpad) plus mouse drag-to-scroll; click suppression after a drag. Counter shows position in the filtered set.
- Detail swap uses `AnimatePresence mode="wait"` (short crossfade/slide), disabled under reduced motion. Live region announces the selected entry.
- Empty data → designed `EmptyFrame`; zero filtered results → framed message.

## Activity interaction

- Chart is one focusable group (`tabIndex=0`) with `aria-roledescription="contribution calendar"`.
- Arrow keys move a cursor day-by-day/week-by-week; Home/End jump to range edges; pointer hover moves the same cursor.
- Readout (`aria-live="polite"`) shows either the hovered/cursor day + count or the date range. Cursor cell gets an outline.
- Loading renders a calm placeholder grid; error renders `Notice` + Retry; unconfigured shows dashes and an empty grid; legend and `GitHub · Updated …` line on ready.

## States

- Activity: loading placeholder grid + `…`; error `Notice` + Retry; unconfigured `—` + empty grid + "Not configured".
- Anime / Manga: loading skeleton tiles (6); error `Notice` + Retry, with raw transport messages ("Failed to fetch") normalized to "MyAnimeList favorites are unavailable right now." while specific hook messages (sample unavailable, user not found, rate limit) pass through; unconfigured / empty `EmptyFrame`.
- Weather: `…` + "Loading weather"; error `—` + "Weather unavailable" + Retry; unconfigured `—` + "Not configured".
- Copy buttons use `navigator.clipboard` with a `execCommand('copy')` fallback and confirm visually + through a `role="status"` live region.
- All custom properties and classes are prefixed (`--fl-*`, surface tokens `--fl-s-*`, classes `.fl-*`, state classes `.fl-is-*`, keyframes `fl-pulse`).

## Files

- `index.html`, `main.tsx` — entry (inline theme script, MotionConfig reducedMotion="user").
- `Folio.tsx` — shared hooks lifted once; composes chrome + spreads.
- `chapters.ts`, `navigation.ts`, `useActiveChapter.ts`, `format.ts`, `motion.ts`.
- `components/`: `TopBar`, `ChapterIndex`, `Reveal`, `SpreadHead`, `CoverSpread`, `WorkSpread`, `ActivitySpread`, `StackSpread`, `BasedSpread`, `ListeningSpread`, `ReadingSpread`, `ShelfSpread`, `ElsewhereSpread`, `CopyButton`, `Notice`, `EmptyFrame`.
- `folio.css` — all styles, prefixed `fl-`.
