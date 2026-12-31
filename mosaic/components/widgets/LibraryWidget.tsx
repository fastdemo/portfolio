import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { ReadItem } from '../../../shared/content'
import { safeExternalUrl, tidy } from '../../../shared/data'
import type { FavoriteEntry, MalState } from '../../../shared/hooks'
import { ArrowUpRightIcon } from '../../../shared/icons'
import { pad2 } from '../../format'
import { EASE_OUT } from '../../motion'
import { TileHead } from '../GlassTile'
import { EmptyState, Notice } from '../States'

interface ReadView {
  key: string
  ordinal: number
  title: string
  author: string
  kind: string
  url: string
}

type LibraryTab = 'reading' | 'anime' | 'manga'
const TAB_ORDER: LibraryTab[] = ['reading', 'anime', 'manga']

function normalizeReads(reads: ReadItem[]): ReadView[] {
  return (reads ?? []).map((read, index) => ({
    key: `read-${index}`,
    ordinal: index + 1,
    title: tidy(read.title),
    author: tidy(read.author),
    kind: tidy(read.kind),
    url: safeExternalUrl(read.url),
  }))
}

function pickFanCovers(state: MalState): FavoriteEntry[] {
  if (state.status !== 'ready') return []
  const { anime, manga } = state.data
  const picks: FavoriteEntry[] = []
  if (anime[0]) picks.push(anime[0])
  if (manga[0]) picks.push(manga[0])
  if (anime[1]) picks.push(anime[1])
  else if (manga[1]) picks.push(manga[1])
  return picks.slice(0, 3)
}

function restCount(state: MalState, kind: 'anime' | 'manga'): string {
  if (state.status === 'ready') return pad2(state.data[kind].length)
  if (state.status === 'loading') return '…'
  return '—'
}

export function LibraryRest({ reads, mal }: { reads: ReadItem[]; mal: MalState }) {
  const normalizedReads = useMemo(() => normalizeReads(reads), [reads])
  const fan = useMemo(() => pickFanCovers(mal), [mal])
  const firstRead = normalizedReads[0]
  const fanIsPlaceholder = mal.status !== 'ready' || fan.length === 0
  const fanSlots = fanIsPlaceholder
    ? Array.from({ length: 3 }, (_, index) => ({ key: `placeholder-${index}`, entry: null as FavoriteEntry | null }))
    : fan.map((entry) => ({ key: entry.key, entry }))

  return (
    <div className="msc-library-rest">
      <TileHead id="msc-library-title" title="Library" />

      <p className="msc-library-summary">
        <span>
          Reading <span className="msc-library-count">{pad2(normalizedReads.length)}</span>
        </span>
        <span className="msc-library-dot" aria-hidden="true">
          ·
        </span>
        <span>
          Anime <span className="msc-library-count">{restCount(mal, 'anime')}</span>
        </span>
        <span className="msc-library-dot" aria-hidden="true">
          ·
        </span>
        <span>
          Manga <span className="msc-library-count">{restCount(mal, 'manga')}</span>
        </span>
      </p>

      <div className="msc-library-preview">
        <div
          className={`msc-cover-fan${fanIsPlaceholder ? ' msc-is-placeholder' : ''}`}
          aria-hidden="true"
        >
          {fanSlots.map((slot, index) => (
            <div className={`msc-fan-card msc-fan-card--${index + 1}`} key={slot.key}>
              {slot.entry?.image ? (
                <img src={slot.entry.image} alt="" loading="lazy" referrerPolicy="no-referrer" />
              ) : (
                <span className="msc-cover-empty">—</span>
              )}
            </div>
          ))}
        </div>

        <div className="msc-library-read">
          {firstRead ? (
            <>
              <p className="msc-library-read-kind">{firstRead.kind || 'Reading'}</p>
              <p className="msc-library-read-title">{firstRead.title || 'Untitled'}</p>
              {firstRead.author ? <p className="msc-library-read-author">{firstRead.author}</p> : null}
              {normalizedReads.length > 1 ? (
                <p className="msc-library-read-more">+{normalizedReads.length - 1} more</p>
              ) : null}
            </>
          ) : (
            <p className="msc-library-read-empty">No reading entries yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}

function TabCount({ value }: { value: number | null }) {
  return <span className="msc-lib-tab-count">{value === null ? '—' : pad2(value)}</span>
}

function ReadingPanel({ reads }: { reads: ReadView[] }) {
  if (reads.length === 0) {
    return <EmptyState message="No reading entries have been added yet." />
  }

  return (
    <ol className="msc-reads-list">
      {reads.map((read) => (
        <li className="msc-read-row" key={read.key}>
          <span className="msc-read-num" aria-hidden="true">
            {pad2(read.ordinal)}
          </span>
          <div className="msc-read-main">
            <p className="msc-read-title">{read.title || 'Untitled'}</p>
            <p className="msc-read-by">
              {[read.author, read.kind].filter(Boolean).join(' · ') || '—'}
            </p>
          </div>
          {read.url ? (
            <a
              className="msc-icon-link"
              href={read.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${read.title || 'reading item'} (opens in new tab)`}
            >
              <ArrowUpRightIcon />
            </a>
          ) : (
            <span className="msc-icon-spacer" aria-hidden="true" />
          )}
        </li>
      ))}
    </ol>
  )
}

function MalPanel({
  kind,
  state,
  retry,
}: {
  kind: 'anime' | 'manga'
  state: MalState
  retry: () => void
}) {
  if (state.status === 'error') {
    const known =
      state.message.startsWith('MyAnimeList') || state.message.startsWith('Sample favorites')
    return (
      <Notice
        message={known ? state.message : 'MyAnimeList favorites are unavailable right now.'}
        onRetry={retry}
      />
    )
  }

  if (state.status === 'unconfigured') {
    return <EmptyState message={`No MyAnimeList username is set for ${kind} favorites.`} />
  }

  if (state.status === 'loading') {
    return (
      <div aria-busy="true">
        <p className="sr-only" role="status">
          Loading {kind} favorites from MyAnimeList.
        </p>
        <ol className="msc-fav-grid msc-fav-grid--skeleton" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <li className="msc-fav-item" key={index}>
              <span className="msc-fav-cover msc-fav-cover--skeleton" />
              <span className="msc-fav-index">{pad2(index + 1)}</span>
              <span className="msc-fav-title-skeleton" />
            </li>
          ))}
        </ol>
      </div>
    )
  }

  const entries = state.data[kind]
  if (entries.length === 0) {
    return <EmptyState message={`No ${kind} favorites have been added yet.`} />
  }

  return (
    <ol className="msc-fav-grid">
      {entries.map((entry, index) => {
        const url = safeExternalUrl(entry.url)
        const body = (
          <>
            <span className="msc-fav-cover">
              {entry.image ? (
                <img src={entry.image} alt="" loading="lazy" referrerPolicy="no-referrer" />
              ) : (
                <span className="msc-fav-cover-empty msc-cover-empty" aria-hidden="true">
                  —
                </span>
              )}
            </span>
            <span className="msc-fav-meta">
              <span className="msc-fav-index" aria-hidden="true">
                {pad2(index + 1)}
              </span>
              <span className="msc-fav-title">{entry.title}</span>
              {url ? <ArrowUpRightIcon className="msc-fav-arrow" /> : null}
            </span>
          </>
        )

        return (
          <li className="msc-fav-item" key={entry.key}>
            {url ? (
              <a
                className="msc-fav-card"
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${entry.title} on MyAnimeList (opens in new tab)`}
              >
                {body}
              </a>
            ) : (
              <div className="msc-fav-card">{body}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

interface LibrarySheetProps {
  reads: ReadItem[]
  mal: MalState
  retry: () => void
}

export function LibrarySheet({ reads, mal, retry }: LibrarySheetProps) {
  const normalizedReads = useMemo(() => normalizeReads(reads), [reads])
  const [tab, setTab] = useState<LibraryTab>('reading')
  const reduceMotion = useReducedMotion() === true
  const tabRefs = useRef<Record<LibraryTab, HTMLButtonElement | null>>({
    reading: null,
    anime: null,
    manga: null,
  })

  const tabs: Array<{ key: LibraryTab; label: string; count: number | null }> = [
    { key: 'reading', label: 'Reading', count: normalizedReads.length },
    {
      key: 'anime',
      label: 'Anime',
      count: mal.status === 'ready' ? mal.data.anime.length : null,
    },
    {
      key: 'manga',
      label: 'Manga',
      count: mal.status === 'ready' ? mal.data.manga.length : null,
    },
  ]

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, current: LibraryTab) {
    const currentIndex = TAB_ORDER.indexOf(current)
    let nextIndex = currentIndex

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % TAB_ORDER.length
        break
      case 'ArrowLeft':
        nextIndex = (currentIndex - 1 + TAB_ORDER.length) % TAB_ORDER.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = TAB_ORDER.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    const nextTab = TAB_ORDER[nextIndex]
    setTab(nextTab)
    tabRefs.current[nextTab]?.focus()
  }

  return (
    <div className="msc-library-sheet">
      <div className="msc-lib-tabs" role="tablist" aria-label="Library categories">
        {tabs.map((item) => {
          const selected = tab === item.key
          return (
            <button
              key={item.key}
              ref={(node) => {
                tabRefs.current[item.key] = node
              }}
              type="button"
              role="tab"
              id={`msc-lib-tab-${item.key}`}
              className={`msc-lib-tab${selected ? ' msc-is-active' : ''}`}
              aria-selected={selected}
              aria-controls={`msc-lib-panel-${item.key}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(item.key)}
              onKeyDown={(event) => handleTabKeyDown(event, item.key)}
            >
              <span>{item.label}</span>
              <TabCount value={item.count} />
            </button>
          )
        })}
      </div>

      <div
        className="msc-lib-panel"
        role="tabpanel"
        id={`msc-lib-panel-${tab}`}
        aria-labelledby={`msc-lib-tab-${tab}`}
      >
        <motion.div
          key={tab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
        >
          {tab === 'reading' ? (
            <ReadingPanel reads={normalizedReads} />
          ) : (
            <MalPanel kind={tab} state={mal} retry={retry} />
          )}
        </motion.div>
      </div>
    </div>
  )
}
