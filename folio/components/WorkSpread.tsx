import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { WorkItem } from '../../shared/content'
import { assetUrl, safeExternalUrl, tidy } from '../../shared/data'
import { ArrowRightIcon, ArrowUpRightIcon } from '../../shared/icons'
import { countOf, pad } from '../format'
import { EASE_OUT } from '../motion'
import { EmptyFrame } from './EmptyFrame'
import { Reveal } from './Reveal'
import { SpreadHead } from './SpreadHead'

interface WorkSpreadProps {
  items: WorkItem[]
}

interface Entry {
  key: string
  item: WorkItem
}

interface DragState {
  pointerId: number
  startX: number
  startLeft: number
  moved: boolean
}

const DETAIL_ID = 'fl-work-detail'

function entryLinks(item: WorkItem) {
  return (item.links ?? [])
    .map((link) => ({ label: tidy(link.label) || 'Open', url: safeExternalUrl(link.url) }))
    .filter((link) => link.url)
}

export function WorkSpread({ items }: WorkSpreadProps) {
  const reduce = useReducedMotion()
  const [filter, setFilter] = useState('all')
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const jacketRefs = useRef(new Map<string, HTMLButtonElement>())
  const focusKeyRef = useRef<string | null>(null)
  const dragRef = useRef<DragState | null>(null)
  const draggedRef = useRef(false)
  const [dragging, setDragging] = useState(false)

  const entries = useMemo<Entry[]>(
    () =>
      (items ?? []).map((item, index) => ({
        key: `${tidy(item.id) || 'work'}-${index}`,
        item,
      })),
    [items],
  )

  const kinds = useMemo(() => {
    const list: string[] = []
    for (const entry of entries) {
      const kind = tidy(entry.item.kind)
      if (kind && !list.includes(kind)) list.push(kind)
    }
    return list
  }, [entries])

  const effectiveFilter = filter === 'all' || kinds.includes(filter) ? filter : 'all'

  const filtered = useMemo(
    () =>
      effectiveFilter === 'all'
        ? entries
        : entries.filter((entry) => tidy(entry.item.kind) === effectiveFilter),
    [entries, effectiveFilter],
  )

  const active = filtered.find((entry) => entry.key === selectedKey) ?? filtered[0] ?? null
  const activeKey = active?.key ?? ''
  const activeIndex = active ? filtered.findIndex((entry) => entry.key === active.key) : -1
  const activeTags = active ? (active.item.tags ?? []).map(tidy).filter(Boolean) : []
  const activeLinks = active ? entryLinks(active.item) : []
  const activeCover = active ? assetUrl(active.item.cover) : ''

  useEffect(() => {
    if (!activeKey) return
    const strip = stripRef.current
    const element = jacketRefs.current.get(activeKey)
    if (!strip || !element) return
    if (focusKeyRef.current === activeKey) {
      focusKeyRef.current = null
      element.focus({ preventScroll: true })
    }
    const stripRect = strip.getBoundingClientRect()
    const elementRect = element.getBoundingClientRect()
    const fullyVisible = elementRect.left >= stripRect.left + 6 && elementRect.right <= stripRect.right - 6
    if (fullyVisible) return
    const target = strip.scrollLeft + (elementRect.left + elementRect.width / 2) - (stripRect.left + stripRect.width / 2)
    strip.scrollTo({ left: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' })
  }, [activeKey, reduce])

  function select(key: string) {
    setSelectedKey(key)
  }

  function selectWithFocus(key: string) {
    focusKeyRef.current = key
    setSelectedKey(key)
  }

  function step(delta: number, moveFocus: boolean) {
    if (!active) return
    const next = filtered[activeIndex + delta]
    if (!next) return
    if (moveFocus) selectWithFocus(next.key)
    else select(next.key)
  }

  function handleStripKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-key]')
    if (!target) return
    const currentIndex = filtered.findIndex((entry) => entry.key === target.dataset.key)
    if (currentIndex < 0) return
    let nextIndex = currentIndex
    if (event.key === 'ArrowRight') nextIndex = Math.min(filtered.length - 1, currentIndex + 1)
    else if (event.key === 'ArrowLeft') nextIndex = Math.max(0, currentIndex - 1)
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = filtered.length - 1
    else return
    event.preventDefault()
    const next = filtered[nextIndex]
    if (next) selectWithFocus(next.key)
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    const strip = stripRef.current
    if (!strip) return
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startLeft: strip.scrollLeft,
      moved: false,
    }
    draggedRef.current = false
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    const strip = stripRef.current
    if (!drag || !strip || drag.pointerId !== event.pointerId) return
    const delta = event.clientX - drag.startX
    if (!drag.moved && Math.abs(delta) > 6) {
      drag.moved = true
      try {
        strip.setPointerCapture(event.pointerId)
      } catch {
        // Pointer capture is an enhancement.
      }
      setDragging(true)
    }
    if (drag.moved) strip.scrollLeft = drag.startLeft - delta
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    const strip = stripRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    if (drag.moved) {
      draggedRef.current = true
      try {
        strip?.releasePointerCapture(event.pointerId)
      } catch {
        // Pointer capture is an enhancement.
      }
      window.setTimeout(() => {
        draggedRef.current = false
      }, 0)
    }
    dragRef.current = null
    setDragging(false)
  }

  function handleClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (!draggedRef.current) return
    draggedRef.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <section id="fl-work" className="fl-spread fl-work" aria-labelledby="fl-work-title" tabIndex={-1}>
      <Reveal>
        <SpreadHead
          number="01"
          title="Work"
          titleId="fl-work-title"
          kicker="Selected projects"
          aside={entries.length ? countOf(entries.length, 'entry', 'entries') : undefined}
        />
      </Reveal>

      {entries.length === 0 ? (
        <Reveal delay={0.05}>
          <EmptyFrame label="Work" note="No work entries yet." />
        </Reveal>
      ) : (
        <>
          <Reveal className="fl-work-tools" delay={0.04}>
            {kinds.length > 1 ? (
              <div className="fl-filters" role="group" aria-label="Filter work by type">
                {['all', ...kinds].map((kind) => {
                  const count =
                    kind === 'all'
                      ? entries.length
                      : entries.filter((entry) => tidy(entry.item.kind) === kind).length
                  const isActive = effectiveFilter === kind
                  return (
                    <button
                      key={kind}
                      type="button"
                      className={`fl-filter${isActive ? ' fl-is-active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => {
                        setFilter(kind)
                        setSelectedKey(null)
                      }}
                    >
                      <span>{kind === 'all' ? 'All' : kind}</span>
                      <span className="fl-filter-count">{pad(count)}</span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <span className="fl-label">All entries</span>
            )}

            {filtered.length > 0 ? (
              <div className="fl-work-nav">
                <button
                  type="button"
                  className="fl-arrow-btn"
                  onClick={() => step(-1, false)}
                  disabled={activeIndex <= 0}
                  aria-label="Previous work entry"
                >
                  <ArrowRightIcon className="fl-icon-prev" />
                </button>
                <span className="fl-work-count" aria-hidden="true">
                  {pad(activeIndex + 1)} / {pad(filtered.length)}
                </span>
                <span className="sr-only" role="status" aria-live="polite">
                  {activeIndex >= 0 ? `Showing ${tidy(active?.item.title) || 'untitled entry'}, entry ${activeIndex + 1} of ${filtered.length}` : ''}
                </span>
                <button
                  type="button"
                  className="fl-arrow-btn"
                  onClick={() => step(1, false)}
                  disabled={activeIndex >= filtered.length - 1}
                  aria-label="Next work entry"
                >
                  <ArrowRightIcon />
                </button>
              </div>
            ) : null}
          </Reveal>

          {filtered.length === 0 ? (
            <Reveal delay={0.06}>
              <EmptyFrame label="Work" note="No entries of this type." />
            </Reveal>
          ) : (
            <>
              <Reveal delay={0.06}>
                <div
                  ref={stripRef}
                  className={`fl-work-strip${dragging ? ' fl-is-dragging' : ''}`}
                  role="group"
                  aria-label="Work entries. Use the left and right arrow keys to move between entries."
                  onKeyDown={handleStripKey}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onClickCapture={handleClickCapture}
                  onDragStart={(event) => event.preventDefault()}
                >
                  {filtered.map((entry, position) => {
                    const item = entry.item
                    const isActive = entry.key === activeKey
                    const title = tidy(item.title)
                    const kind = tidy(item.kind)
                    const year = tidy(item.year)
                    const cover = assetUrl(item.cover)
                    return (
                      <button
                        key={entry.key}
                        type="button"
                        ref={(node) => {
                          if (node) jacketRefs.current.set(entry.key, node)
                          else jacketRefs.current.delete(entry.key)
                        }}
                        data-key={entry.key}
                        className={`fl-jacket${isActive ? ' fl-is-active' : ''}`}
                        aria-pressed={isActive}
                        aria-controls={DETAIL_ID}
                        onFocus={() => {
                          if (dragRef.current) return
                          if (!isActive) select(entry.key)
                        }}
                        onClick={() => select(entry.key)}
                      >
                        <span className="fl-jacket-cover">
                          {cover ? (
                            <img src={cover} alt="" loading="lazy" referrerPolicy="no-referrer" draggable={false} />
                          ) : (
                            <span className="fl-jacket-cover-empty" aria-hidden="true">
                              —
                            </span>
                          )}
                        </span>
                        <span className="fl-jacket-meta">
                          <span className="fl-jacket-index">{pad(position + 1)}</span>
                          <span className="fl-jacket-kind">{kind || '—'}</span>
                          <span className="fl-jacket-year">{year || '—'}</span>
                        </span>
                        <span className="fl-jacket-title">{title || '—'}</span>
                      </button>
                    )
                  })}
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="fl-work-detail-wrap" id={DETAIL_ID} role="region" aria-label="Selected work entry">
                  <AnimatePresence mode="wait" initial={false}>
                    {active ? (
                      <motion.article
                        key={active.key}
                        className="fl-work-detail"
                        initial={reduce ? false : { opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          reduce
                            ? { opacity: 0, transition: { duration: 0 } }
                            : { opacity: 0, y: -8, transition: { duration: 0.14, ease: 'easeIn' } }
                        }
                        transition={{ duration: reduce ? 0 : 0.3, ease: EASE_OUT }}
                      >
                        <figure className="fl-work-figure">
                          {activeCover ? (
                            <img
                              src={activeCover}
                              alt=""
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              draggable={false}
                            />
                          ) : (
                            <span className="fl-work-figure-empty" aria-hidden="true">
                              —
                            </span>
                          )}
                        </figure>

                        <div className="fl-work-copy">
                          <p className="fl-work-meta">
                            <span>
                              {pad(activeIndex + 1)} / {pad(filtered.length)}
                            </span>
                            <span>{tidy(active.item.kind) || '—'}</span>
                            <span>{tidy(active.item.year) || '—'}</span>
                          </p>
                          <h3 className="fl-work-name">{tidy(active.item.title) || '—'}</h3>
                          <p className="fl-work-summary">{tidy(active.item.summary) || 'No summary provided.'}</p>
                          {activeTags.length ? (
                            <ul className="fl-work-tags" aria-label="Tags">
                              {activeTags.map((tag, index) => (
                                <li key={`${tag}-${index}`}>{tag}</li>
                              ))}
                            </ul>
                          ) : null}
                          {activeLinks.length ? (
                            <div className="fl-work-links">
                              {activeLinks.map((link, index) => (
                                <a
                                  key={`${link.label}-${link.url}-${index}`}
                                  className="fl-link"
                                  href={link.url}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <span>{link.label}</span>
                                  <ArrowUpRightIcon />
                                </a>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      </motion.article>
                    ) : null}
                  </AnimatePresence>
                </div>
              </Reveal>
            </>
          )}
        </>
      )}
    </section>
  )
}
