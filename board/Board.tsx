import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { content } from '../shared/content'
import { tidy, withBase } from '../shared/data'
import { useGitHubActivity, useLocalTime, useMalFavorites, useWeather } from '../shared/hooks'
import { ThemeToggle } from '../shared/ThemeToggle'
import { ActivityTile } from './components/ActivityTile'
import { BasedTile } from './components/BasedTile'
import { ContactTile } from './components/ContactTile'
import { IdentityTile } from './components/IdentityTile'
import { ListeningTile } from './components/ListeningTile'
import { MalTile } from './components/MalTile'
import { ReadingTile } from './components/ReadingTile'
import { StackTile } from './components/StackTile'
import { WorkTile } from './components/WorkTile'
import { TILE_TITLES, type TileId } from './types'

const TILE_ORDER: TileId[] = ['based', 'work', 'stack', 'listening', 'activity', 'contact', 'reading', 'anime', 'manga']

function scrollTileIntoView(id: TileId, behavior: ScrollBehavior) {
  const tile = document.getElementById(`brd-tile-${id}`)
  if (!tile) return

  let top = 0
  let node: HTMLElement | null = tile
  while (node) {
    top += node.offsetTop
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null
  }

  const topbar = document.querySelector<HTMLElement>('.brd-topbar')?.offsetHeight ?? 56
  window.scrollTo({ top: Math.max(0, top - topbar - 10), behavior })
}

export function Board() {
  const profile = content
  const sample = profile.sample === true
  const reduceMotion = useReducedMotion()

  const [focusedId, setFocusedId] = useState<TileId | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const previousFocus = useRef<TileId | null>(null)
  const restoreFocus = useRef(false)

  const activity = useGitHubActivity(tidy(profile.identity.github.username), sample)
  const favorites = useMalFavorites(tidy(profile.favorites.mal.username), sample)
  const weather = useWeather(profile.location)
  const localTime = useLocalTime(profile.location.timezone)

  const openTile = useCallback((id: TileId) => {
    previousFocus.current = id
    restoreFocus.current = true
    setFocusedId(id)
    setAnnouncement(`${TILE_TITLES[id]} tile focused. Press Escape to return to the board.`)
  }, [])

  const closeTile = useCallback(() => {
    if (!focusedId) return
    previousFocus.current = focusedId
    restoreFocus.current = true
    setFocusedId(null)
    setAnnouncement('Returned to the board.')
  }, [focusedId])

  const toggleFocus = useCallback(
    (id: TileId) => {
      if (focusedId === id) closeTile()
      else openTile(id)
    },
    [focusedId, closeTile, openTile],
  )

  useEffect(() => {
    if (!focusedId) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeTile()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [focusedId, closeTile])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const behavior: ScrollBehavior = reduceMotion ? 'auto' : 'smooth'

      if (focusedId) {
        scrollTileIntoView(focusedId, behavior)
        const tile = document.getElementById(`brd-tile-${focusedId}`)
        const active = document.activeElement
        if (!tile || !active || !tile.contains(active)) {
          document.getElementById(`brd-focus-btn-${focusedId}`)?.focus({ preventScroll: true })
        }
        return
      }

      if (restoreFocus.current && previousFocus.current) {
        restoreFocus.current = false
        const id = previousFocus.current
        scrollTileIntoView(id, behavior)
        document.getElementById(`brd-focus-btn-${id}`)?.focus({ preventScroll: true })
      }
    })
    return () => window.cancelAnimationFrame(frame)
  }, [focusedId, reduceMotion])

  const tiles: Record<TileId, ReactNode> = {
    based: (
      <BasedTile
        key="based"
        location={profile.location}
        localTime={localTime}
        weather={weather.state}
        onRetryWeather={weather.retry}
        focused={focusedId === 'based'}
        onToggleFocus={toggleFocus}
      />
    ),
    work: (
      <WorkTile
        key="work"
        items={profile.work ?? []}
        focused={focusedId === 'work'}
        onToggleFocus={toggleFocus}
      />
    ),
    stack: (
      <StackTile
        key="stack"
        groups={profile.stack ?? []}
        focused={focusedId === 'stack'}
        onToggleFocus={toggleFocus}
      />
    ),
    listening: (
      <ListeningTile
        key="listening"
        song={profile.favorites.song}
        focused={focusedId === 'listening'}
        onToggleFocus={toggleFocus}
      />
    ),
    activity: (
      <ActivityTile
        key="activity"
        state={activity.state}
        retry={activity.retry}
        focused={focusedId === 'activity'}
        onToggleFocus={toggleFocus}
      />
    ),
    contact: (
      <ContactTile
        key="contact"
        profile={profile}
        focused={focusedId === 'contact'}
        onToggleFocus={toggleFocus}
      />
    ),
    reading: (
      <ReadingTile
        key="reading"
        items={profile.favorites.reads ?? []}
        focused={focusedId === 'reading'}
        onToggleFocus={toggleFocus}
      />
    ),
    anime: (
      <MalTile
        key="anime"
        kind="anime"
        state={favorites.state}
        retry={favorites.retry}
        focused={focusedId === 'anime'}
        onToggleFocus={toggleFocus}
      />
    ),
    manga: (
      <MalTile
        key="manga"
        kind="manga"
        state={favorites.state}
        retry={favorites.retry}
        focused={focusedId === 'manga'}
        onToggleFocus={toggleFocus}
      />
    ),
  }

  const visibleIds = focusedId ? [focusedId] : TILE_ORDER

  return (
    <div className="brd">
      <a className="brd-skip" href="#brd-main">
        Skip to board
      </a>
      <h1 className="sr-only">Portfolio</h1>

      <header className="brd-topbar">
        <div className="brd-topbar-left">
          <a className="brd-brand" href={withBase('')}>
            Main
          </a>
          <span className="brd-slash" aria-hidden="true">
            /
          </span>
          <span className="brd-current">Board</span>
          <span className="brd-current-num">02</span>
          {focusedId ? (
            <>
              <span className="brd-slash brd-slash--focus" aria-hidden="true">
                /
              </span>
              <span className="brd-current brd-current--focus">{TILE_TITLES[focusedId]}</span>
            </>
          ) : null}
          {sample ? (
            <span
              className="brd-sample"
              title="Placeholder content. Replace it in shared/content/portfolio.json."
            >
              Sample content
            </span>
          ) : null}
        </div>
        <ThemeToggle className="brd-theme" />
      </header>

      <main className="brd-main" id="brd-main" tabIndex={-1}>
        <div className={`brd-board${focusedId ? ' is-focus' : ''}`}>
          {!focusedId ? <IdentityTile profile={profile} /> : null}
          {visibleIds.map((id) => tiles[id])}
        </div>
      </main>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}
