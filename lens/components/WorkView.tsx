import { useId, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { WorkItem } from '../../shared/content'
import { assetUrl, safeExternalUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { pad2 } from '../lib/format'
import { EASE_OUT } from '../motion'
import { EmptyState } from './EmptyState'

interface WorkViewProps {
  items: WorkItem[]
}

export function WorkView({ items }: WorkViewProps) {
  const baseId = useId()
  const reduceMotion = useReducedMotion() === true
  const [filter, setFilter] = useState('all')
  const [openKey, setOpenKey] = useState<string | null>(null)

  const kinds = useMemo(
    () => Array.from(new Set(items.map((item) => tidy(item.kind)).filter(Boolean))),
    [items],
  )
  const activeFilter = filter === 'all' || kinds.includes(filter) ? filter : 'all'
  const filtered = useMemo(
    () => (activeFilter === 'all' ? items : items.filter((item) => tidy(item.kind) === activeFilter)),
    [activeFilter, items],
  )

  if (items.length === 0) {
    return <EmptyState label="Work" message="No projects have been added yet." />
  }

  return (
    <div className="lns-work">
      {kinds.length > 1 ? (
        <div className="lns-filters" role="group" aria-label="Filter work by type">
          {['all', ...kinds].map((kind) => {
            const isActive = activeFilter === kind
            const count = kind === 'all' ? items.length : items.filter((item) => tidy(item.kind) === kind).length
            return (
              <button
                key={kind}
                type="button"
                className={`lns-filter ${isActive ? 'is-active' : ''}`}
                aria-pressed={isActive}
                onClick={() => {
                  setFilter(kind)
                  setOpenKey(null)
                }}
              >
                <span>{kind === 'all' ? 'All' : kind}</span>
                <span className="lns-filter-count">{pad2(count)}</span>
              </button>
            )
          })}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          label={activeFilter === 'all' ? 'Work' : activeFilter}
          message={activeFilter === 'all' ? 'No projects have been added yet.' : 'No projects match this filter.'}
        />
      ) : (
        <ol className="lns-work-list">
          {filtered.map((item, index) => {
            const rowKey = `${tidy(item.id) || 'work'}-${index}`
            const panelId = `${baseId}-work-${index}`
            const open = openKey === rowKey
            const title = tidy(item.title)
            const kind = tidy(item.kind)
            const year = tidy(item.year)
            const summary = tidy(item.summary)
            const cover = assetUrl(item.cover)
            const tags = (item.tags ?? []).map(tidy).filter(Boolean)
            const links = (item.links ?? [])
              .map((link) => ({ label: tidy(link.label) || 'Open', url: safeExternalUrl(link.url) }))
              .filter((link) => link.url)
            const expandable = Boolean(summary || cover || tags.length || links.length)

            const row = (
              <>
                <span className="lns-work-index" aria-hidden="true">
                  {pad2(index + 1)}
                </span>
                <span className="lns-work-main">
                  <span className="lns-work-title">{title || 'Untitled project'}</span>
                  <span className="lns-work-sub" aria-hidden="true">
                    {[kind, year].filter(Boolean).join(' · ') || '—'}
                  </span>
                </span>
                <span className="lns-work-kind">{kind || '—'}</span>
                <span className="lns-work-year">{year || '—'}</span>
                {expandable ? (
                  <span className="lns-work-toggle" aria-hidden="true">
                    <span />
                    <span />
                  </span>
                ) : (
                  <span className="lns-work-toggle-empty" aria-hidden="true" />
                )}
              </>
            )

            return (
              <li key={rowKey} className={`lns-work-item ${open ? 'is-open' : ''}`}>
                {expandable ? (
                  <button
                    type="button"
                    className="lns-work-row"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenKey(open ? null : rowKey)}
                  >
                    {row}
                  </button>
                ) : (
                  <div className="lns-work-row">{row}</div>
                )}

                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      key="detail"
                      id={panelId}
                      className="lns-work-detail-wrap"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        height: { duration: reduceMotion ? 0 : 0.34, ease: EASE_OUT },
                        opacity: { duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' },
                      }}
                    >
                      <div className="lns-work-detail">
                        {cover ? (
                          <div className="lns-work-cover">
                            <img src={cover} alt="" loading="lazy" referrerPolicy="no-referrer" />
                          </div>
                        ) : null}
                        <div className="lns-work-copy">
                          {summary ? <p className="lns-work-summary">{summary}</p> : null}
                          {tags.length ? (
                            <ul className="lns-work-tags" aria-label="Tags">
                              {tags.map((tag, tagIndex) => (
                                <li key={`${tag}-${tagIndex}`}>{tag}</li>
                              ))}
                            </ul>
                          ) : null}
                          {links.length ? (
                            <div className="lns-work-links">
                              {links.map((link, linkIndex) => (
                                <a
                                  key={`${link.label}-${linkIndex}`}
                                  className="lns-link"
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
