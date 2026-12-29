import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { WorkItem } from '../../shared/content'
import { assetUrl, safeExternalUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { EASE_OUT } from '../motion'
import { EmptyTable } from './EmptyTable'

interface WorkChapterProps {
  items: WorkItem[]
}

export function WorkChapter({ items }: WorkChapterProps) {
  const reduceMotion = useReducedMotion()
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [filter, setFilter] = useState('all')

  const kinds = useMemo(
    () => Array.from(new Set(items.map((item) => tidy(item.kind)).filter(Boolean))),
    [items],
  )

  const filtered = useMemo(
    () => (filter === 'all' ? items : items.filter((item) => tidy(item.kind) === filter)),
    [filter, items],
  )

  if (items.length === 0) {
    return <EmptyTable variant="work" label="Work has no entries" columns={['Project', 'Type', 'Year']} />
  }

  return (
    <div className="ldg-work">
      {kinds.length > 1 ? (
        <div className="ldg-filters" role="group" aria-label="Filter work by type">
          {['all', ...kinds].map((kind) => {
            const count = kind === 'all' ? items.length : items.filter((item) => tidy(item.kind) === kind).length
            return (
              <button
                key={kind}
                type="button"
                className={`ldg-filter ${filter === kind ? 'is-active' : ''}`}
                aria-pressed={filter === kind}
                onClick={() => {
                  setFilter(kind)
                  setActiveKey(null)
                }}
              >
                <span>{kind === 'all' ? 'All' : kind}</span>
                <span className="ldg-filter-count">{String(count).padStart(2, '0')}</span>
              </button>
            )
          })}
        </div>
      ) : null}

      <ol className="ldg-work-list">
        {filtered.map((item, index) => {
          const rowKey = `${tidy(item.id) || 'work'}-${index}`
          const panelId = `work-panel-${index}`
          const open = activeKey === rowKey
          const title = tidy(item.title)
          const kind = tidy(item.kind)
          const year = tidy(item.year)
          const summary = tidy(item.summary)
          const cover = assetUrl(item.cover)
          const tags = item.tags.map(tidy).filter(Boolean)
          const links = item.links
            .map((link) => ({ label: tidy(link.label) || 'Open', url: safeExternalUrl(link.url) }))
            .filter((link) => link.url)
          const expandable = Boolean(summary || cover || tags.length || links.length)

          const row = (
            <>
              <span className="ldg-work-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="ldg-work-title">{title || '—'}</span>
              <span className="ldg-work-kind">{kind || '—'}</span>
              <span className="ldg-work-year">{year || '—'}</span>
              {expandable ? (
                <span className="ldg-work-toggle" aria-hidden="true">
                  <span />
                  <span />
                </span>
              ) : (
                <span aria-hidden="true" />
              )}
            </>
          )

          return (
            <li key={rowKey} className={`ldg-work-item ${open ? 'is-open' : ''}`}>
              {expandable ? (
                <button
                  type="button"
                  className="ldg-work-row"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setActiveKey(open ? null : rowKey)}
                >
                  {row}
                </button>
              ) : (
                <div className="ldg-work-row">{row}</div>
              )}

              <AnimatePresence initial={false}>
                {open ? (
                  <motion.div
                    key="detail"
                    id={panelId}
                    className="ldg-work-detail-wrap"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                      height: { duration: reduceMotion ? 0 : 0.36, ease: EASE_OUT },
                      opacity: { duration: reduceMotion ? 0 : 0.22, ease: 'easeOut' },
                    }}
                  >
                    <div className="ldg-work-detail">
                      {cover ? (
                        <div className="ldg-work-cover">
                          <img src={cover} alt="" loading="lazy" referrerPolicy="no-referrer" />
                        </div>
                      ) : null}
                      <div className="ldg-work-copy">
                        {summary ? <p className="ldg-work-summary">{summary}</p> : null}
                        {tags.length ? (
                          <ul className="ldg-work-tags" aria-label="Tags">
                            {tags.map((tag) => (
                              <li key={tag}>{tag}</li>
                            ))}
                          </ul>
                        ) : null}
                        {links.length ? (
                          <div className="ldg-work-links">
                            {links.map((link) => (
                              <a key={`${link.label}-${link.url}`} href={link.url} target="_blank" rel="noreferrer">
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
            </li>
          )
        })}
      </ol>
    </div>
  )
}
