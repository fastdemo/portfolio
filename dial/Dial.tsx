import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion, useSpring } from 'motion/react'
import { content } from '../shared/content'
import { tidy, withBase } from '../shared/data'
import { useGitHubActivity, useLocalTime, useMalFavorites, useWeather } from '../shared/hooks'
import { ThemeToggle } from '../shared/ThemeToggle'
import {
  CHAPTERS,
  CHAPTER_COUNT,
  STOP_DEGREES,
  chapterIndexFromHash,
  mod,
  pad2,
  plural,
  shortestStep,
  type ChapterId,
} from './chapters'
import { AboutPanel } from './components/AboutPanel'
import { ActivityPanel } from './components/ActivityPanel'
import { BasedPanel } from './components/BasedPanel'
import { DialFace } from './components/DialFace'
import { ElsewherePanel } from './components/ElsewherePanel'
import { ListeningPanel } from './components/ListeningPanel'
import { MalPanel } from './components/MalPanel'
import { MobileBar } from './components/MobileBar'
import { ReadingPanel } from './components/ReadingPanel'
import { StackPanel } from './components/StackPanel'
import { WorkPanel } from './components/WorkPanel'
import { DIAL_SPRING, EASE_OUT } from './motion'

interface DialState {
  index: number
  rotation: number
}

interface DragState {
  pointerId: number
  lastAngle: number
  total: number
  startRotation: number
  moved: boolean
}

const MOBILE_QUERY = '(max-width: 1023px)'
const WHEEL_STEP_THRESHOLD = 24
const WHEEL_LOCK_MS = 300
const DRAG_THRESHOLD_DEGREES = 5

function readInitialState(): DialState {
  const index = typeof window === 'undefined' ? 0 : chapterIndexFromHash(window.location.hash)
  return { index, rotation: index * STOP_DEGREES }
}

function pointerAngle(event: PointerEvent<HTMLDivElement>): number {
  const rect = event.currentTarget.getBoundingClientRect()
  const x = event.clientX - (rect.left + rect.width / 2)
  const y = event.clientY - (rect.top + rect.height / 2)
  return (Math.atan2(y, x) * 180) / Math.PI
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values))
}

export function Dial() {
  const profile = content
  const sample = profile.sample === true
  const activity = useGitHubActivity(profile.identity.github.username, sample)
  const favorites = useMalFavorites(profile.favorites.mal.username, sample)
  const weather = useWeather(profile.location)
  const localTime = useLocalTime(profile.location.timezone)
  const reduceMotion = useReducedMotion() === true

  const [state, setState] = useState<DialState>(readInitialState)
  const stateRef = useRef(state)
  stateRef.current = state

  const rotation = useSpring(state.rotation, DIAL_SPRING)
  const firstSpringSync = useRef(true)
  useEffect(() => {
    if (firstSpringSync.current) {
      firstSpringSync.current = false
      return
    }
    if (reduceMotion) rotation.jump(state.rotation)
    else rotation.set(state.rotation)
  }, [state.rotation, reduceMotion, rotation])

  const dialRef = useRef<HTMLDivElement>(null)
  const stopRefs = useRef<Array<HTMLButtonElement | null>>([])
  const railRef = useRef<HTMLDivElement>(null)
  const paneScrollRef = useRef<HTMLDivElement>(null)
  const previousIndexRef = useRef(state.index)

  const dragRef = useRef<DragState | null>(null)
  const [dragging, setDragging] = useState(false)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const dragIndexRef = useRef<number | null>(null)

  const goTo = useCallback((next: number) => {
    setState((previous) => {
      const index = mod(next, CHAPTER_COUNT)
      if (index === previous.index) return previous
      const step = shortestStep(previous.index, index)
      return { index, rotation: previous.rotation + step * STOP_DEGREES }
    })
  }, [])

  const handleSelect = useCallback(
    (index: number) => {
      goTo(index)
    },
    [goTo],
  )

  const handleStep = useCallback((direction: -1 | 1) => {
    setState((previous) => ({
      index: mod(previous.index + direction, CHAPTER_COUNT),
      rotation: previous.rotation + direction * STOP_DEGREES,
    }))
  }, [])

  // Chapter change side effects: hash, pane scroll, mobile scroll, rail visibility.
  useEffect(() => {
    const changed = previousIndexRef.current !== state.index
    previousIndexRef.current = state.index
    const id = CHAPTERS[state.index].id

    try {
      if (window.location.hash !== `#${id}`) {
        window.history.replaceState(null, '', `#${id}`)
      }
    } catch {
      // History replacement is optional (sandboxed contexts).
    }

    const rail = railRef.current
    const tab = rail?.querySelector<HTMLElement>(`[data-tab="${id}"]`)
    if (rail && tab) {
      const centered = tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2
      const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth)
      rail.scrollTo({
        left: Math.min(Math.max(0, centered), maxScroll),
        behavior: reduceMotion ? 'auto' : 'smooth',
      })
    }

    if (!changed) return
    if (paneScrollRef.current) paneScrollRef.current.scrollTop = 0
    if (window.matchMedia(MOBILE_QUERY).matches && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
    }
  }, [state.index, reduceMotion])

  // Deep links edited in the address bar (or visited via hash navigation).
  useEffect(() => {
    const handleHashChange = () => {
      const id = window.location.hash.replace(/^#/, '').toLowerCase()
      const index = CHAPTERS.findIndex((chapter) => chapter.id === id)
      if (index >= 0) goTo(index)
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [goTo])

  // Wheel while the pointer is over the dial. Non-passive so stepping doesn't scroll a page.
  useEffect(() => {
    const dial = dialRef.current
    if (!dial) return
    let accumulated = 0
    let lastStep = 0

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return
      const axis = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1
      const delta = axis * unit
      if (delta === 0) return
      event.preventDefault()
      const now = performance.now()
      if (now - lastStep < WHEEL_LOCK_MS) return
      accumulated += delta
      if (Math.abs(accumulated) < WHEEL_STEP_THRESHOLD) return
      const direction = accumulated > 0 ? 1 : -1
      accumulated = 0
      lastStep = now
      goTo(stateRef.current.index + direction)
    }

    dial.addEventListener('wheel', handleWheel, { passive: false })
    return () => dial.removeEventListener('wheel', handleWheel)
  }, [goTo])

  function handleDialKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const focused = document.activeElement
    const focusedStopIndex = focused instanceof HTMLButtonElement ? stopRefs.current.indexOf(focused) : -1
    const base = focusedStopIndex >= 0 ? focusedStopIndex : state.index
    let target: number | null = null
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        target = mod(base + 1, CHAPTER_COUNT)
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        target = mod(base - 1, CHAPTER_COUNT)
        break
      case 'Home':
        target = 0
        break
      case 'End':
        target = CHAPTER_COUNT - 1
        break
      default:
        return
    }
    event.preventDefault()
    goTo(target)
    if (focusedStopIndex >= 0) stopRefs.current[target]?.focus()
  }

  function handleRailKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const focused = document.activeElement
    const focusedTab = focused instanceof HTMLElement ? focused.closest<HTMLElement>('[data-tab]') : null
    const focusedIndex = CHAPTERS.findIndex((chapter) => chapter.id === focusedTab?.dataset.tab)
    const base = focusedIndex >= 0 ? focusedIndex : state.index
    let target: number | null = null
    switch (event.key) {
      case 'ArrowRight':
        target = mod(base + 1, CHAPTER_COUNT)
        break
      case 'ArrowLeft':
        target = mod(base - 1, CHAPTER_COUNT)
        break
      case 'Home':
        target = 0
        break
      case 'End':
        target = CHAPTER_COUNT - 1
        break
      default:
        return
    }
    event.preventDefault()
    goTo(target)
    const tab = railRef.current?.querySelector<HTMLButtonElement>(`[data-tab="${CHAPTERS[target].id}"]`)
    tab?.focus()
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const target = event.target as HTMLElement
    if (target.closest('button')) return
    const dial = event.currentTarget
    dragRef.current = {
      pointerId: event.pointerId,
      lastAngle: pointerAngle(event),
      total: 0,
      startRotation: state.rotation,
      moved: false,
    }
    try {
      dial.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is an enhancement.
    }
    dragIndexRef.current = state.index
    setDragIndex(state.index)
    setDragging(true)
    dial.focus({ preventScroll: true })
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const angle = pointerAngle(event)
    let delta = angle - drag.lastAngle
    if (delta > 180) delta -= 360
    if (delta < -180) delta += 360
    drag.lastAngle = angle
    drag.total += delta

    if (!drag.moved && Math.abs(drag.total) >= DRAG_THRESHOLD_DEGREES) drag.moved = true
    if (!drag.moved) return

    const raw = drag.startRotation + drag.total
    if (reduceMotion) rotation.jump(raw)
    else rotation.set(raw)

    const nextIndex = mod(Math.round(raw / STOP_DEGREES), CHAPTER_COUNT)
    if (dragIndexRef.current !== nextIndex) {
      dragIndexRef.current = nextIndex
      setDragIndex(nextIndex)
    }
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>, commit: boolean) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragRef.current = null
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // Capture may already be released.
    }
    setDragging(false)

    const raw = drag.startRotation + drag.total
    if (commit && drag.moved) {
      const snapped = Math.round(raw / STOP_DEGREES) * STOP_DEGREES
      const index = mod(Math.round(snapped / STOP_DEGREES), CHAPTER_COUNT)
      setState({ index, rotation: snapped })
      if (reduceMotion) rotation.jump(snapped)
      else rotation.set(snapped)
    } else if (reduceMotion) {
      rotation.jump(state.rotation)
    } else {
      rotation.set(state.rotation)
    }

    dragIndexRef.current = null
    setDragIndex(null)
  }

  // Content summaries
  const work = profile.work ?? []
  const stack = profile.stack ?? []
  const reads = profile.favorites.reads ?? []
  const socials = profile.socials ?? []
  const email = tidy(profile.contact.email)
  const locality = [tidy(profile.location.city), tidy(profile.location.country)].filter(Boolean).join(', ')
  const songTitle = tidy(profile.favorites.song.title)
  const malReady = favorites.state.status === 'ready' ? favorites.state.data : null

  const descriptors = useMemo<Record<ChapterId, string>>(() => {
    const workKinds = unique(work.map((item) => tidy(item.kind)).filter(Boolean))
    const readKinds = unique(reads.map((item) => tidy(item.kind)).filter(Boolean))
    const stackItems = stack.reduce(
      (total, group) => total + (group.items ?? []).map(tidy).filter(Boolean).length,
      0,
    )
    const elsewhereParts: string[] = []
    if (socials.length) elsewhereParts.push(plural(socials.length, 'profile'))
    if (email) elsewhereParts.push('email')

    return {
      about: 'Identity and introduction',
      work: work.length
        ? [...(workKinds.length ? [workKinds.join(', ')] : []), plural(work.length, 'project')].join(' · ')
        : 'No projects listed',
      activity: 'GitHub contribution calendar',
      stack: stack.length
        ? `${plural(stack.length, 'group')} · ${plural(stackItems, 'entry', 'entries')}`
        : 'No stack listed',
      based: locality ? `${locality} · local time and weather` : 'Local time and weather',
      listening: songTitle ? `Favorite song · ${songTitle}` : 'Favorite song on Spotify',
      reading: reads.length
        ? [...(readKinds.length ? [readKinds.join(', ')] : []), plural(reads.length, 'entry', 'entries')].join(' · ')
        : 'No reading list yet',
      anime:
        malReady !== null
          ? `MyAnimeList favorites · ${plural(malReady.anime.length, 'entry', 'entries')}`
          : 'MyAnimeList favorites',
      manga:
        malReady !== null
          ? `MyAnimeList favorites · ${plural(malReady.manga.length, 'entry', 'entries')}`
          : 'MyAnimeList favorites',
      elsewhere: elsewhereParts.length ? elsewhereParts.join(' · ') : 'Social profiles and contact',
    }
  }, [work, stack, reads, socials.length, email, locality, songTitle, malReady])

  function renderPane(id: ChapterId) {
    switch (id) {
      case 'about':
        return <AboutPanel profile={profile} />
      case 'work':
        return <WorkPanel items={work} />
      case 'activity':
        return <ActivityPanel state={activity.state} retry={activity.retry} />
      case 'stack':
        return <StackPanel groups={stack} />
      case 'based':
        return (
          <BasedPanel
            location={profile.location}
            localTime={localTime}
            weather={weather.state}
            onRetryWeather={weather.retry}
          />
        )
      case 'listening':
        return <ListeningPanel song={profile.favorites.song} />
      case 'reading':
        return <ReadingPanel items={reads} />
      case 'anime':
        return <MalPanel kind="anime" state={favorites.state} retry={favorites.retry} />
      case 'manga':
        return <MalPanel kind="manga" state={favorites.state} retry={favorites.retry} />
      case 'elsewhere':
        return <ElsewherePanel profile={profile} />
    }
  }

  const chapter = CHAPTERS[state.index]
  const displayIndex = dragIndex ?? state.index

  return (
    <div className="dl">
      <a className="dl-skip" href="#dl-pane">
        Skip to chapter content
      </a>
      <h1 className="sr-only">{tidy(profile.identity.name) || 'Portfolio'}</h1>

      <header className="dl-topbar">
        <div className="dl-topbar-left">
          <a className="dl-brand" href={withBase('')}>
            Main
          </a>
          <span className="dl-slash" aria-hidden="true">
            /
          </span>
          <span className="dl-current">Dial</span>
          <span className="dl-current-num">04</span>
          {sample ? (
            <span className="dl-sample" title="Placeholder content. Replace it in shared/content/portfolio.json.">
              Sample content
            </span>
          ) : null}
        </div>
        <ThemeToggle className="dl-theme" />
      </header>

      <MobileBar
        activeIndex={state.index}
        rotation={rotation}
        railRef={railRef}
        onSelect={handleSelect}
        onStep={handleStep}
        onRailKeyDown={handleRailKeyDown}
      />

      <div className="dl-workspace">
        <aside className="dl-stage" aria-label="Chapter instrument">
          <DialFace
            displayIndex={displayIndex}
            committedIndex={state.index}
            rotation={rotation}
            localTime={localTime}
            dragging={dragging}
            dialRef={dialRef}
            stopRefs={stopRefs}
            onSelect={handleSelect}
            onStep={handleStep}
            onKeyDown={handleDialKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(event) => finishDrag(event, true)}
            onPointerCancel={(event) => finishDrag(event, false)}
          />
        </aside>

        <main className="dl-pane" id="dl-pane" tabIndex={-1}>
          <div className="dl-pane-scroll" ref={paneScrollRef}>
            <div className="dl-pane-inner">
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={chapter.id}
                  className="dl-chapter"
                  aria-labelledby="dl-chapter-title"
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    reduceMotion
                      ? { opacity: 0, transition: { duration: 0 } }
                      : { opacity: 0, y: -6, transition: { duration: 0.12, ease: 'easeOut' } }
                  }
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : {
                          opacity: { duration: 0.22, ease: 'easeOut' },
                          y: { duration: 0.3, ease: EASE_OUT },
                        }
                  }
                >
                  <header className="dl-pane-head">
                    <p className="dl-pane-kicker">
                      <span className="dl-pane-square" aria-hidden="true" />
                      <span className="dl-nums">
                        Chapter {pad2(state.index + 1)} / {CHAPTER_COUNT}
                      </span>
                    </p>
                    <h2 id="dl-chapter-title" className="dl-pane-title">
                      {chapter.title}
                    </h2>
                    <p className="dl-pane-desc">{descriptors[chapter.id]}</p>
                  </header>
                  <div className="dl-pane-body">{renderPane(chapter.id)}</div>
                </motion.article>
              </AnimatePresence>
            </div>
          </div>
        </main>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {`Chapter ${pad2(state.index + 1)} of ${CHAPTER_COUNT}: ${chapter.title}`}
      </p>
    </div>
  )
}
