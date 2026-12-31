import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { content } from '../shared/content'
import { tidy } from '../shared/data'
import { useGitHubActivity, useLocalTime, useMalFavorites, useWeather } from '../shared/hooks'
import { Field } from './components/Field'
import { GlassTile } from './components/GlassTile'
import { Sheet } from './components/Sheet'
import { UtilityBar } from './components/UtilityBar'
import { ActivityRest, ActivitySheet } from './components/widgets/ActivityWidget'
import { BasedRest, BasedSheet } from './components/widgets/BasedWidget'
import { IdentityRest, IdentitySheet } from './components/widgets/IdentityWidget'
import { LibraryRest, LibrarySheet } from './components/widgets/LibraryWidget'
import { ListeningRest, ListeningSheet } from './components/widgets/ListeningWidget'
import { StackRest, StackSheet } from './components/widgets/StackWidget'
import { WorkRest, WorkSheet } from './components/widgets/WorkWidget'
import { WIDGETS, type WidgetId } from './widgets'

const DESKTOP_FRAME_QUERY = '(min-width: 1120px) and (min-height: 640px)'

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])

  return matches
}

export function Mosaic() {
  const profile = content
  const sample = profile.sample === true
  const appRef = useRef<HTMLDivElement>(null)
  const isDesktopFrame = useMediaQuery(DESKTOP_FRAME_QUERY)
  const reduceMotion = useReducedMotion() === true
  const morph = isDesktopFrame && !reduceMotion

  const [openId, setOpenId] = useState<WidgetId | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const openIdRef = useRef<WidgetId | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const restoreFocusRef = useRef(false)

  const github = tidy(profile.identity.github.username).replace(/^@/, '')
  const activity = useGitHubActivity(github, sample)
  const mal = useMalFavorites(profile.favorites.mal.username, sample)
  const weather = useWeather(profile.location)
  const localTime = useLocalTime(profile.location.timezone)
  const displayName = tidy(profile.identity.name)

  const openTile = useCallback((id: WidgetId, trigger: HTMLButtonElement) => {
    openIdRef.current = id
    triggerRef.current = trigger
    restoreFocusRef.current = false
    setOpenId(id)
  }, [])

  const closeSheet = useCallback(() => {
    if (openIdRef.current === null) return
    openIdRef.current = null
    restoreFocusRef.current = true
    setOpenId(null)
  }, [])

  const handleExitComplete = useCallback(() => {
    if (!restoreFocusRef.current) return
    restoreFocusRef.current = false
    const trigger = triggerRef.current
    if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: true })
    setAnnouncement('Details closed. Returned to the portfolio tiles.')
  }, [])

  // Pointer-reactive light field + restrained glass sheen. Fine pointers only;
  // disabled for reduced motion and reduced transparency.
  useEffect(() => {
    const app = appRef.current
    if (!app) return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!finePointer.matches) return

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const transparencyQuery = window.matchMedia('(prefers-reduced-transparency: reduce)')

    let fieldFrame = 0
    let pointerX = 0
    let pointerY = 0
    let sheenHost: HTMLElement | null = null

    const applyField = () => {
      fieldFrame = 0
      app.style.setProperty('--msc-px', pointerX.toFixed(3))
      app.style.setProperty('--msc-py', pointerY.toFixed(3))
    }

    const clearSheen = () => {
      if (sheenHost) {
        sheenHost.style.setProperty('--msc-sheen-on', '0')
        sheenHost = null
      }
    }

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return
      const calm = reduceQuery.matches || transparencyQuery.matches

      if (calm) {
        pointerX = 0
        pointerY = 0
        clearSheen()
        if (!fieldFrame) fieldFrame = window.requestAnimationFrame(applyField)
        return
      }

      pointerX = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1
      pointerY = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1
      if (!fieldFrame) fieldFrame = window.requestAnimationFrame(applyField)

      const target =
        event.target instanceof Element ? event.target.closest<HTMLElement>('.msc-sheen-host') : null

      if (target !== sheenHost) {
        if (sheenHost) sheenHost.style.setProperty('--msc-sheen-on', '0')
        sheenHost = target
        if (target) target.style.setProperty('--msc-sheen-on', '1')
      }

      if (target) {
        const rect = target.getBoundingClientRect()
        const x = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 100
        const y = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 100
        target.style.setProperty('--msc-mx', `${x.toFixed(1)}%`)
        target.style.setProperty('--msc-my', `${y.toFixed(1)}%`)
      }
    }

    const handleLeave = () => {
      pointerX = 0
      pointerY = 0
      clearSheen()
      if (!fieldFrame) fieldFrame = window.requestAnimationFrame(applyField)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', handleLeave)

    return () => {
      window.removeEventListener('pointermove', handleMove)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
      if (fieldFrame) window.cancelAnimationFrame(fieldFrame)
      if (sheenHost) sheenHost.style.setProperty('--msc-sheen-on', '0')
    }
  }, [])

  let sheetBody: ReactNode = null
  if (openId === 'identity') sheetBody = <IdentitySheet profile={profile} />
  else if (openId === 'work') sheetBody = <WorkSheet items={profile.work ?? []} />
  else if (openId === 'activity') {
    sheetBody = <ActivitySheet state={activity.state} retry={activity.retry} username={github} />
  } else if (openId === 'listening') {
    sheetBody = <ListeningSheet song={profile.favorites.song} />
  } else if (openId === 'stack') sheetBody = <StackSheet groups={profile.stack ?? []} />
  else if (openId === 'based') {
    sheetBody = (
      <BasedSheet
        profile={profile}
        localTime={localTime}
        weather={weather.state}
        onRetryWeather={weather.retry}
      />
    )
  } else if (openId === 'library') {
    sheetBody = (
      <LibrarySheet
        reads={profile.favorites.reads ?? []}
        mal={mal.state}
        retry={mal.retry}
      />
    )
  }

  const activeMeta = openId ? WIDGETS[openId] : null
  const tileMorph = morph && openId === null

  return (
    <div className="msc-app" ref={appRef}>
      <a className="msc-skip" href="#msc-main">
        Skip to portfolio tiles
      </a>
      <h1 className="sr-only">{displayName ? `Portfolio of ${displayName}` : 'Portfolio'}</h1>

      <Field />
      <UtilityBar sample={sample} />

      <main
        id="msc-main"
        className={`msc-board${openId ? ' msc-is-receded' : ''}`}
        tabIndex={-1}
      >
        <div className="msc-grid">
          <GlassTile
            id="identity"
            index={0}
            labelledBy="msc-identity-title"
            morph={tileMorph}
            onOpen={openTile}
          >
            <IdentityRest profile={profile} />
          </GlassTile>

          <GlassTile
            id="work"
            index={1}
            labelledBy="msc-work-title"
            morph={tileMorph}
            onOpen={openTile}
          >
            <WorkRest items={profile.work ?? []} />
          </GlassTile>

          <GlassTile
            id="activity"
            index={2}
            labelledBy="msc-activity-title"
            morph={tileMorph}
            onOpen={openTile}
          >
            <ActivityRest state={activity.state} retry={activity.retry} />
          </GlassTile>

          <GlassTile
            id="listening"
            index={3}
            labelledBy="msc-listening-title"
            morph={tileMorph}
            onOpen={openTile}
          >
            <ListeningRest song={profile.favorites.song} />
          </GlassTile>

          <GlassTile
            id="stack"
            index={4}
            labelledBy="msc-stack-title"
            morph={tileMorph}
            onOpen={openTile}
          >
            <StackRest groups={profile.stack ?? []} />
          </GlassTile>

          <GlassTile
            id="based"
            index={5}
            labelledBy="msc-based-tile-title"
            morph={tileMorph}
            onOpen={openTile}
          >
            <BasedRest
              profile={profile}
              localTime={localTime}
              weather={weather.state}
              onRetryWeather={weather.retry}
            />
          </GlassTile>

          <GlassTile
            id="library"
            index={6}
            labelledBy="msc-library-title"
            morph={tileMorph}
            onOpen={openTile}
          >
            <LibraryRest reads={profile.favorites.reads ?? []} mal={mal.state} />
          </GlassTile>
        </div>
      </main>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <AnimatePresence onExitComplete={handleExitComplete}>
        {openId && activeMeta ? (
          <Sheet
            key={openId}
            widget={openId}
            title={activeMeta.title}
            sample={sample}
            morph={morph}
            reduceMotion={reduceMotion}
            onClose={closeSheet}
          >
            {sheetBody}
          </Sheet>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
