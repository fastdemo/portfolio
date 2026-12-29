import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { WorkItem } from '../../shared/content'
import { assetUrl, safeExternalUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { pad2 } from '../chapters'
import { EASE_OUT } from '../motion'
import { EmptyFrame } from './EmptyFrame'

interface WorkPanelProps {
  items: WorkItem[]
}

export function WorkPanel({ items }: WorkPanelProps) {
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
    return <EmptyFrame left="Work" right="Projects" note="No projects listed." />
  }

  return (
    <div className="dl-work">
      {kinds.length > 1 ? (
        <div className="dl-filters" role="group" aria-label="Filter work by type">
          {['all', ...kinds].map((kind) => {
            const count = kind === 'all' ? items.length : items.filter((item) => tidy(item.kind) === kind).length
            const active = activeFilter === kind
            return (
              <button
                key={kind}
                type="button"
                className={`dl-filter ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => {
                  setFilter(kind)
                  setOpenKey(null)
                }}
              >
                <span>{kind === 'all' ? 'All' : kind}</span>
                <span className="dl-filter-count dl-nums">{pad2(count)}</span>
              </button>
            )
          })}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <p className="dl-note">No projects match this filter.</p>
      ) : (
        <ol className="dl-work-list">
          {filtered.map((item, index) => {
            const rowKey = `${tidy(item.id) || 'work'}-${index}`
            const panelId = `dl-work-panel-${index}`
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
                <span className="dl-work-index dl-nums">{pad2(index + 1)}</span>
                <span className="dl-work-title">{title || '—'}</span>
                <span className="dl-work-meta">
                  <span className="dl-work-kind">{kind || '—'}</span>
                  <span className="dl-work-sep" aria-hidden="true">
                    /
                  </span>
                  <span className="dl-work-year dl-nums">{year || '—'}</span>
                </span>
                {expandable ? (
                  <span className="dl-work-toggle" aria-hidden="true">
                    <span />
                    <span />
                  </span>
                ) : (
                  <span aria-hidden="true" />
                )}
              </>
            )

            return (
              <li key={rowKey} className={`dl-work-item ${open ? 'is-open' : ''}`}>
                {expandable ? (
                  <button
                    type="button"
                    className="dl-work-row"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenKey(open ? null : rowKey)}
                  >
                    {row}
                  </button>
                ) : (
                  <div className="dl-work-row">{row}</div>
                )}

                <div id={panelId} className="dl-work-detail-wrap">
                  <AnimatePresence initial={false}>
                    {open ? (
                      <motion.div
                        key="detail"
                        className="dl-work-detail-anim"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          height: { duration: reduceMotion ? 0 : 0.36, ease: EASE_OUT },
                          opacity: { duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' },
                        }}
                      >
                        <div className={`dl-work-detail ${cover ? '' : 'is-solo'}`}>
                          {cover ? (
                            <div className="dl-work-cover">
                              <img src={cover} alt="" loading="lazy" referrerPolicy="no-referrer" />
                            </div>
                          ) : null}
                          <div className="dl-work-copy">
                            {summary ? <p className="dl-work-summary">{summary}</p> : null}
                            {tags.length ? (
                              <ul className="dl-work-tags" aria-label="Tags">
                                {tags.map((tag, tagIndex) => (
                                  <li key={`${tag}-${tagIndex}`}>{tag}</li>
                                ))}
                              </ul>
                            ) : null}
                            {links.length ? (
                              <div className="dl-work-links">
                                {links.map((link, linkIndex) => (
                                  <a
                                    key={`${link.label}-${link.url}-${linkIndex}`}
                                    href={link.url}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    {link.label}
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
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
