import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { WorkItem } from '../../shared/content'
import { assetUrl, safeExternalUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { pad2 } from '../format'
import { EASE_OUT } from '../motion'
import type { TileId } from '../types'
import { EmptyFrame, Kicker, Tile, TileHead } from './Tile'

interface WorkTileProps {
  items: WorkItem[]
  focused: boolean
  onToggleFocus: (id: TileId) => void
}

interface WorkEntry {
  uid: string
  key: string
  item: WorkItem
}

function WorkStage({ item }: { item: WorkItem }) {
  const title = tidy(item.title)
  const kind = tidy(item.kind)
  const year = tidy(item.year)
  const summary = tidy(item.summary)
  const cover = assetUrl(item.cover)
  const tags = (item.tags ?? []).map(tidy).filter(Boolean)
  const links = (item.links ?? [])
    .map((link) => ({ label: tidy(link.label) || 'Open', url: safeExternalUrl(link.url) }))
    .filter((link) => link.url)
  const meta = [kind, year].filter(Boolean).join(' · ')

  return (
    <div className="brd-stage">
      <div className={`brd-stage-cover${cover ? ' has-image' : ''}`}>
        {cover ? (
          <img src={cover} alt="" loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <span className="brd-stage-cover-mark" aria-hidden="true">
            —
          </span>
        )}
      </div>

      <div className="brd-stage-copy">
        <p className="brd-stage-meta">{meta || '—'}</p>
        <h3 className="brd-stage-title">{title || '—'}</h3>
        {summary ? <p className="brd-stage-summary">{summary}</p> : null}
        {tags.length ? (
          <ul className="brd-stage-tags" aria-label="Tags">
            {tags.map((tag, index) => (
              <li key={`${tag}-${index}`}>{tag}</li>
            ))}
          </ul>
        ) : null}
        {links.length ? (
          <div className="brd-stage-links">
            {links.map((link, index) => (
              <a key={`${link.label}-${link.url}-${index}`} href={link.url} target="_blank" rel="noreferrer">
                {link.label}
                <ArrowUpRightIcon />
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function WorkTile({ items, focused, onToggleFocus }: WorkTileProps) {
  const [filter, setFilter] = useState('all')
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const entries = useMemo<WorkEntry[]>(
    () =>
      (items ?? []).map((item, index) => ({
        uid: `item-${index}`,
        key: tidy(item.id) || `work-${index}`,
        item,
      })),
    [items],
  )

  const kinds = useMemo(
    () => Array.from(new Set(entries.map((entry) => tidy(entry.item.kind)).filter(Boolean))),
    [entries],
  )

  const effectiveFilter = filter === 'all' || kinds.includes(filter) ? filter : 'all'

  const filtered = useMemo(
    () => (effectiveFilter === 'all' ? entries : entries.filter((entry) => tidy(entry.item.kind) === effectiveFilter)),
    [entries, effectiveFilter],
  )

  const activeEntry = filtered.find((entry) => entry.key === activeKey) ?? filtered[0]
  const showTabs = filtered.length > 1
  const totalLabel = entries.length ? pad2(entries.length) : '—'

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = filtered.length - 1
    let next = -1

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = index === last ? 0 : index + 1
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        next = index === 0 ? last : index - 1
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = last
        break
      default:
        return
    }

    const entry = filtered[next]
    if (!entry) return
    event.preventDefault()
    setActiveKey(entry.key)
    tabRefs.current[next]?.focus()
  }

  return (
    <Tile id="work" focused={focused} labelledBy="brd-work-title">
      <TileHead
        id="work"
        kicker={<Kicker label="Selected work" meta={totalLabel} />}
        title="Work"
        titleId="brd-work-title"
        focused={focused}
        onToggleFocus={onToggleFocus}
      />

      {entries.length === 0 ? (
        <EmptyFrame left="Work" right="Projects" caption="No entries yet" />
      ) : (
        <>
          {kinds.length > 1 ? (
            <div className="brd-filters" role="group" aria-label="Filter work by type">
              {[{ key: 'all', label: 'All', count: entries.length }, ...kinds.map((kind) => ({
                key: kind,
                label: kind,
                count: entries.filter((entry) => tidy(entry.item.kind) === kind).length,
              }))].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className={`brd-filter${effectiveFilter === option.key ? ' is-active' : ''}`}
                  aria-pressed={effectiveFilter === option.key}
                  onClick={() => {
                    setFilter(option.key)
                    setActiveKey(null)
                  }}
                >
                  <span>{option.label}</span>
                  <span className="brd-filter-count">{pad2(option.count)}</span>
                </button>
              ))}
            </div>
          ) : null}

          {activeEntry ? (
            <>
              <div
                className="brd-work-stage"
                id="brd-work-stage"
                role="tabpanel"
                aria-labelledby={showTabs ? `brd-work-tab-${activeEntry.uid}` : undefined}
                aria-label={showTabs ? undefined : tidy(activeEntry.item.title) || 'Selected project'}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeEntry.uid}
                    className="brd-work-stage-inner"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                  >
                    <WorkStage item={activeEntry.item} />
                  </motion.div>
                </AnimatePresence>
              </div>

              {showTabs ? (
                <div className="brd-work-tabs" role="tablist" aria-label="Work items">
                  {filtered.map((entry, index) => {
                    const isActive = entry.key === activeEntry.key
                    const tabTitle = tidy(entry.item.title) || '—'
                    const tabMeta = [tidy(entry.item.kind), tidy(entry.item.year)].filter(Boolean).join(' · ')
                    return (
                      <button
                        key={entry.uid}
                        ref={(node) => {
                          tabRefs.current[index] = node
                        }}
                        type="button"
                        role="tab"
                        id={`brd-work-tab-${entry.uid}`}
                        aria-selected={isActive}
                        aria-controls="brd-work-stage"
                        tabIndex={isActive ? 0 : -1}
                        className={`brd-work-tab${isActive ? ' is-active' : ''}`}
                        onClick={() => setActiveKey(entry.key)}
                        onKeyDown={(event) => handleTabKeyDown(event, index)}
                      >
                        <span className="brd-work-tab-index">{pad2(index + 1)}</span>
                        <span className="brd-work-tab-text">
                          <span className="brd-work-tab-title">{tabTitle}</span>
                          <span className="brd-work-tab-meta">{tabMeta || '—'}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              ) : null}
            </>
          ) : (
            <EmptyFrame left="Work" right="Projects" caption="No entries" />
          )}
        </>
      )}
    </Tile>
  )
}
