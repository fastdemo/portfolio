import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { content } from '../shared/content'
import { tidy } from '../shared/data'
import { useGitHubActivity, useLocalTime, useMalFavorites, useWeather } from '../shared/hooks'
import { AboutView } from './components/AboutView'
import { ActivityView } from './components/ActivityView'
import { BasedView } from './components/BasedView'
import { ElsewhereView } from './components/ElsewhereView'
import { FavoritesView } from './components/FavoritesView'
import { Field } from './components/Field'
import { IdentityPane } from './components/IdentityPane'
import { ListeningView } from './components/ListeningView'
import { ReadingView } from './components/ReadingView'
import { SectionNav } from './components/SectionNav'
import { StackView } from './components/StackView'
import { Topbar } from './components/Topbar'
import { WorkView } from './components/WorkView'
import { pad2 } from './lib/format'
import { EASE_OUT, HEADING_MORPH } from './motion'
import type { SectionId, SectionMeta } from './sections'

function countNote(value: number, singular: string, plural: string): string {
  return value > 0 ? `${pad2(value)} ${value === 1 ? singular : plural}` : '—'
}

export function Lens() {
  const profile = content
  const sample = profile.sample === true
  const [active, setActive] = useState<SectionId>('about')
  const reduceMotion = useReducedMotion() === true
  const appRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLElement>(null)

  const github = tidy(profile.identity.github.username).replace(/^@/, '')
  const displayName = tidy(profile.identity.name)
  const activity = useGitHubActivity(github, sample)
  const favorites = useMalFavorites(profile.favorites.mal.username, sample)
  const weather = useWeather(profile.location)
  const localTime = useLocalTime(profile.location.timezone)

  const malNote = (count: number): string => {
    if (favorites.state.status === 'ready') return countNote(count, 'title', 'titles')
    if (favorites.state.status === 'loading') return '…'
    return '—'
  }

  const sections: SectionMeta[] = [
    { id: 'about', number: '01', label: 'About', title: 'About', eyebrow: 'Profile', note: '' },
    {
      id: 'work',
      number: '02',
      label: 'Work',
      title: 'Work',
      eyebrow: 'Selected work',
      note: countNote(profile.work.length, 'project', 'projects'),
    },
    {
      id: 'activity',
      number: '03',
      label: 'Activity',
      title: 'Activity',
      eyebrow: 'GitHub contributions',
      note: github ? `@${github}` : '—',
    },
    {
      id: 'stack',
      number: '04',
      label: 'Stack',
      title: 'Stack',
      eyebrow: 'Tools & languages',
      note: countNote((profile.stack ?? []).length, 'group', 'groups'),
    },
    {
      id: 'listening',
      number: '05',
      label: 'Listening',
      title: 'Listening',
      eyebrow: 'Favorite song',
      note: 'Spotify',
    },
    {
      id: 'reading',
      number: '06',
      label: 'Reading',
      title: 'Reading',
      eyebrow: 'Books & articles',
      note: countNote((profile.favorites.reads ?? []).length, 'entry', 'entries'),
    },
    {
      id: 'anime',
      number: '07',
      label: 'Anime',
      title: 'Anime',
      eyebrow: 'MyAnimeList favorites',
      note: malNote(favorites.state.status === 'ready' ? favorites.state.data.anime.length : 0),
    },
    {
      id: 'manga',
      number: '08',
      label: 'Manga',
      title: 'Manga',
      eyebrow: 'MyAnimeList favorites',
      note: malNote(favorites.state.status === 'ready' ? favorites.state.data.manga.length : 0),
    },
    {
      id: 'elsewhere',
      number: '09',
      label: 'Elsewhere',
      title: 'Elsewhere',
      eyebrow: 'Socials & contact',
      note: '',
    },
    {
      id: 'based',
      number: '10',
      label: 'Based',
      title: 'Based',
      eyebrow: 'Location, time & weather',
      note: '',
    },
  ]

  const activeMeta = sections.find((section) => section.id === active) ?? sections[0]

  const selectSection = useCallback(
    (id: SectionId) => {
      setActive(id)
      const lens = lensRef.current
      if (!lens) return
      const offset = Number.parseFloat(window.getComputedStyle(lens).scrollMarginTop) || 0
      const rect = lens.getBoundingClientRect()
      if (rect.top < offset - 1) {
        window.scrollTo({
          top: window.scrollY + rect.top - offset,
          behavior: reduceMotion ? 'auto' : 'smooth',
        })
      }
    },
    [reduceMotion],
  )

  // Keep sticky offsets accurate when wrapping or text zoom changes the bar/dock height.
  useEffect(() => {
    const app = appRef.current
    const bar = barRef.current
    const nav = navRef.current
    if (!app || !bar || !nav || typeof ResizeObserver === 'undefined') return
    const sync = () => {
      app.style.setProperty('--lns-bar-h', `${bar.getBoundingClientRect().height.toFixed(1)}px`)
      app.style.setProperty('--lns-dock-h', `${nav.getBoundingClientRect().height.toFixed(1)}px`)
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(bar)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [])

  // Keep the active stop visible inside the horizontally scrolling dock on narrow screens.
  useEffect(() => {
    const nav = navRef.current
    if (!nav || nav.scrollWidth <= nav.clientWidth + 1) return
    const stop = nav.querySelector<HTMLElement>(`[data-section="${active}"]`)
    if (!stop) return
    const navRect = nav.getBoundingClientRect()
    const stopRect = stop.getBoundingClientRect()
    const delta = stopRect.left - navRect.left - (nav.clientWidth - stopRect.width) / 2
    if (Math.abs(delta) > 2) nav.scrollBy({ left: delta, behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [active, reduceMotion])

  // Pointer-reactive light field parallax + restrained glass sheen (pointer enhancement only).
  useEffect(() => {
    const app = appRef.current
    if (!app) return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!finePointer.matches) return
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const transparencyQuery = window.matchMedia('(prefers-reduced-transparency: reduce)')

    let frame = 0
    let pointerX = 0
    let pointerY = 0
    let sheenPane: HTMLElement | null = null

    const applyField = () => {
      frame = 0
      app.style.setProperty('--lns-px', pointerX.toFixed(3))
      app.style.setProperty('--lns-py', pointerY.toFixed(3))
    }

    const clearSheen = () => {
      if (sheenPane) {
        sheenPane.style.setProperty('--lns-sheen-on', '0')
        sheenPane = null
      }
    }

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return
      const calm = reduceQuery.matches || transparencyQuery.matches
      if (!calm) {
        pointerX = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1
        pointerY = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1
        if (!frame) frame = window.requestAnimationFrame(applyField)
      }

      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('.lns-glass') : null
      if (target !== sheenPane) {
        clearSheen()
        if (target && !calm) {
          sheenPane = target
          target.style.setProperty('--lns-sheen-on', '1')
        }
      }
      if (target && target === sheenPane) {
        const rect = target.getBoundingClientRect()
        const x = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 100
        const y = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 100
        target.style.setProperty('--lns-mx', `${x.toFixed(1)}%`)
        target.style.setProperty('--lns-my', `${y.toFixed(1)}%`)
      }
    }

    const handleLeave = () => {
      pointerX = 0
      pointerY = 0
      clearSheen()
      if (!frame) frame = window.requestAnimationFrame(applyField)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', handleLeave)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  const views: Record<SectionId, ReactNode> = {
    about: <AboutView paragraphs={profile.about ?? []} />,
    work: <WorkView items={profile.work ?? []} />,
    activity: <ActivityView state={activity.state} retry={activity.retry} username={github} />,
    stack: <StackView groups={profile.stack ?? []} />,
    listening: <ListeningView song={profile.favorites.song} />,
    reading: <ReadingView items={profile.favorites.reads ?? []} />,
    anime: <FavoritesView kind="anime" state={favorites.state} retry={favorites.retry} />,
    manga: <FavoritesView kind="manga" state={favorites.state} retry={favorites.retry} />,
    elsewhere: <ElsewhereView profile={profile} />,
    based: (
      <BasedView
        profile={profile}
        localTime={localTime}
        weather={weather.state}
        onRetryWeather={weather.retry}
      />
    ),
  }

  return (
    <div className="lns-app" ref={appRef}>
      <a className="lns-skip" href="#lns-lens">
        Skip to section
      </a>
      <h1 className="sr-only">{displayName ? `Portfolio of ${displayName}` : 'Portfolio'}</h1>

      <Field />

      <div className="lns-shell">
        <Topbar sample={sample} barRef={barRef} />

        <div className="lns-layout">
          <div className="lns-rail">
            <IdentityPane profile={profile} />
            <SectionNav
              sections={sections}
              active={active}
              onSelect={selectSection}
              navRef={navRef}
              reduceMotion={reduceMotion}
            />
          </div>

          <main
            id="lns-lens"
            ref={lensRef}
            className="lns-lens lns-glass"
            tabIndex={-1}
            aria-label={`${activeMeta.title} section`}
          >
            <div className="lns-lens-head">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.header
                  key={active}
                  className="lns-view-heading"
                  layoutId="lns-view-heading"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    reduceMotion
                      ? { opacity: 0, transition: { duration: 0 } }
                      : {
                          opacity: 0,
                          y: -12,
                          transition: { duration: 0.09, ease: 'easeIn', delay: 0 },
                        }
                  }
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : {
                          ...HEADING_MORPH,
                          opacity: { duration: 0.16, ease: 'easeOut', delay: 0.06 },
                          y: { duration: 0.22, ease: EASE_OUT, delay: 0.06 },
                        }
                  }
                >
                  <div className="lns-view-meta">
                    <span className="lns-view-index">{activeMeta.number}</span>
                    <span className="lns-view-eyebrow">{activeMeta.eyebrow}</span>
                    {activeMeta.note ? (
                      <>
                        <span className="lns-view-sep" aria-hidden="true" />
                        <span className="lns-view-note">{activeMeta.note}</span>
                      </>
                    ) : null}
                  </div>
                  <h2 className="lns-view-title">{activeMeta.title}</h2>
                </motion.header>
              </AnimatePresence>
            </div>

            <div className="lns-lens-body">
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={active}
                  className="lns-view"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
                >
                  {views[active]}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        Showing {activeMeta.title}
      </span>
    </div>
  )
}
