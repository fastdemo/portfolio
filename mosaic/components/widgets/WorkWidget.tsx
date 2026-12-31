import { useId, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { WorkItem } from '../../../shared/content'
import { assetUrl, safeExternalUrl, tidy } from '../../../shared/data'
import { ArrowUpRightIcon } from '../../../shared/icons'
import { pad2 } from '../../format'
import { MinusIcon, PlusIcon } from '../../icons'
import { EASE_OUT } from '../../motion'
import { TileHead } from '../GlassTile'
import { EmptyState } from '../States'

interface WorkEntry {
  key: string
  ordinal: number
  title: string
  kind: string
  year: string
  summary: string
  cover: string
  tags: string[]
  links: Array<{ label: string; url: string }>
}

function normalizeWork(items: WorkItem[]): WorkEntry[] {
  return (items ?? []).map((item, index) => ({
    key: `${tidy(item.id) || 'work'}-${index}`,
    ordinal: index + 1,
    title: tidy(item.title),
    kind: tidy(item.kind),
    year: tidy(item.year),
    summary: tidy(item.summary),
    cover: assetUrl(item.cover),
    tags: (item.tags ?? []).map(tidy).filter(Boolean),
    links: (item.links ?? [])
      .map((link) => ({ label: tidy(link.label) || 'Open', url: safeExternalUrl(link.url) }))
      .filter((link) => Boolean(link.url)),
  }))
}

function hasDetails(entry: WorkEntry): boolean {
  return Boolean(entry.cover || entry.summary || entry.tags.length > 0 || entry.links.length > 0)
}

/** Resting editorial preview: featured cover + feature copy + a tight index. */
export function WorkRest({ items }: { items: WorkItem[] }) {
  const entries = useMemo(() => normalizeWork(items), [items])
  const first = entries[0]
  const rest = entries.slice(1, 4)

  return (
    <div className="msc-work-rest-root">
      <TileHead id="msc-work-title" title="Work" meta={pad2(entries.length)} />

      {!first ? (
        <EmptyState message="No projects have been added yet." compact />
      ) : (
        <div className="msc-work-preview">
          <div className={`msc-work-cover${first.cover ? '' : ' msc-work-cover--empty'}`}>
            {first.cover ? (
              <img src={first.cover} alt="" loading="lazy" referrerPolicy="no-referrer" />
            ) : (
              <span className="msc-cover-mark" aria-hidden="true">
                —
              </span>
            )}
          </div>

          <div className="msc-work-copy">
            <p className="msc-work-feature-meta">
              {[first.kind, first.year].filter(Boolean).join(' · ') || 'Project'}
            </p>
            <p className="msc-work-feature-title">{first.title || 'Untitled project'}</p>

            {rest.length > 0 ? (
              <ol className="msc-work-index" aria-label="More projects">
                {rest.map((entry) => (
                  <li className="msc-work-index-row" key={entry.key}>
                    <span className="msc-work-index-num" aria-hidden="true">
                      {pad2(entry.ordinal)}
                    </span>
                    <span className="msc-work-index-title">{entry.title || 'Untitled project'}</span>
                  </li>
                ))}
              </ol>
            ) : first.summary ? (
              <p className="msc-work-single">{first.summary}</p>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}

export function WorkSheet({ items }: { items: WorkItem[] }) {
  const entries = useMemo(() => normalizeWork(items), [items])
  const kinds = useMemo(
    () => Array.from(new Set(entries.map((entry) => entry.kind).filter(Boolean))),
    [entries],
  )
  const reduceMotion = useReducedMotion() === true
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [filter, setFilter] = useState('all')
  const [openKey, setOpenKey] = useState<string | null>(
    () => entries.find(hasDetails)?.key ?? null,
  )

  const activeFilter = filter === 'all' || kinds.includes(filter) ? filter : 'all'
  const filtered = useMemo(
    () =>
      activeFilter === 'all'
        ? entries
        : entries.filter((entry) => entry.kind === activeFilter),
    [activeFilter, entries],
  )

  function applyFilter(kind: string) {
    const next =
      kind === 'all' ? entries : entries.filter((entry) => entry.kind === kind)
    setFilter(kind)
    setOpenKey(next.find(hasDetails)?.key ?? null)
  }

  if (entries.length === 0) {
    return <EmptyState message="No projects have been added yet." />
  }

  return (
    <div className="msc-work-sheet">
      {kinds.length > 1 ? (
        <div className="msc-filters" role="group" aria-label="Filter work by type">
          {[
            { key: 'all', label: 'All', count: entries.length },
            ...kinds.map((kind) => ({
              key: kind,
              label: kind,
              count: entries.filter((entry) => entry.kind === kind).length,
            })),
          ].map((option) => {
            const pressed = activeFilter === option.key
            return (
              <button
                key={option.key}
                type="button"
                className={`msc-filter${pressed ? ' msc-is-active' : ''}`}
                aria-pressed={pressed}
                onClick={() => applyFilter(option.key)}
              >
                <span>{option.label}</span>
                <span className="msc-filter-count">{pad2(option.count)}</span>
              </button>
            )
          })}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState message="No projects match this filter." />
      ) : (
        <ol className="msc-work-list">
          {filtered.map((entry) => {
            const expandable = hasDetails(entry)
            const open = expandable && openKey === entry.key
            const panelId = `${baseId}-work-${entry.ordinal}`

            const rowInner = (
              <>
                <span className="msc-work-row-index" aria-hidden="true">
                  {pad2(entry.ordinal)}
                </span>
                <span className="msc-work-row-main">
                  <span className="msc-work-row-title">{entry.title || 'Untitled project'}</span>
                  <span className="msc-work-row-sub" aria-hidden="true">
                    {[entry.kind, entry.year].filter(Boolean).join(' · ') || '—'}
                  </span>
                </span>
                <span className="msc-work-row-meta">
                  {[entry.kind, entry.year].filter(Boolean).join(' · ') || '—'}
                </span>
                {expandable ? (
                  <span className="msc-work-row-toggle" aria-hidden="true">
                    {open ? <MinusIcon /> : <PlusIcon />}
                  </span>
                ) : (
                  <span className="msc-work-row-toggle msc-work-row-toggle--none" aria-hidden="true" />
                )}
              </>
            )

            return (
              <li
                className={`msc-work-row${open ? ' msc-is-open' : ''}${expandable ? '' : ' msc-is-static'}`}
                key={entry.key}
              >
                {expandable ? (
                  <button
                    type="button"
                    className="msc-work-row-button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenKey(open ? null : entry.key)}
                  >
                    {rowInner}
                  </button>
                ) : (
                  <div className="msc-work-row-button">{rowInner}</div>
                )}

                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      key="detail"
                      id={panelId}
                      className="msc-work-detail-wrap"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        height: { duration: reduceMotion ? 0 : 0.34, ease: EASE_OUT },
                        opacity: { duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' },
                      }}
                    >
                      <div className="msc-work-detail">
                        {entry.cover ? (
                          <div className="msc-work-detail-cover">
                            <img src={entry.cover} alt="" loading="lazy" referrerPolicy="no-referrer" />
                          </div>
                        ) : (
                          <div className="msc-work-detail-cover msc-cover-empty" aria-hidden="true">
                            <span>—</span>
                          </div>
                        )}

                        <div className="msc-work-detail-copy">
                          <p className="msc-work-detail-summary">
                            {entry.summary || 'No description has been added for this project.'}
                          </p>

                          {entry.tags.length > 0 ? (
                            <ul className="msc-tags" aria-label="Tags">
                              {entry.tags.map((tag, tagIndex) => (
                                <li key={`${tag}-${tagIndex}`}>{tag}</li>
                              ))}
                            </ul>
                          ) : null}

                          {entry.links.length > 0 ? (
                            <div className="msc-work-links">
                              {entry.links.map((link, linkIndex) => (
                                <a
                                  key={`${link.label}-${linkIndex}`}
                                  className="msc-link"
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
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
