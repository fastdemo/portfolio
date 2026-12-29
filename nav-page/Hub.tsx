import { motion } from 'motion/react'
import drafts from 'virtual:main-drafts'
import { withBase } from '../shared/data'
import { ArrowUpRightIcon } from '../shared/icons'
import { ThemeToggle } from '../shared/ThemeToggle'

const readyCount = drafts.filter((draft) => draft.status === 'ready').length

export function Hub() {
  return (
    <div className="hub">
      <header className="hub-top">
        <a className="hub-brand" href={withBase('')} aria-label="Main portfolio index">
          Main
        </a>
        <span className="hub-top-label">Portfolio drafts</span>
        <ThemeToggle className="hub-theme" />
      </header>

      <main className="hub-main">
        <div className="hub-intro">
          <h1>Index</h1>
          <p className="hub-count">
            <span>{String(readyCount).padStart(2, '0')} ready</span>
            <span className="hub-count-rule" aria-hidden="true" />
            <span>{String(drafts.length).padStart(2, '0')} total</span>
          </p>
        </div>

        <ol className="hub-list">
          {drafts.map((draft, index) => {
            const ready = draft.status === 'ready'
            const content = (
              <>
                <span className="hub-row-number">{draft.number}</span>
                <span className="hub-row-title">
                  <span className="hub-row-name">{draft.name}</span>
                  <span className="hub-row-form">{draft.form}</span>
                </span>
                <span className="hub-row-summary">{draft.summary}</span>
                <span className="hub-row-state">
                  {ready ? 'Open' : 'Queued'}
                  {ready ? <ArrowUpRightIcon className="hub-row-arrow" /> : null}
                </span>
              </>
            )

            return (
              <motion.li
                key={draft.id}
                className={`hub-row ${ready ? 'is-ready' : 'is-queued'}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.06 * index }}
              >
                {ready ? (
                  <a className="hub-row-link" href={withBase(`${draft.id}/`)}>
                    {content}
                  </a>
                ) : (
                  <div className="hub-row-link">{content}</div>
                )}
              </motion.li>
            )
          })}
        </ol>
      </main>

      <footer className="hub-footer">
        <span>Main</span>
        <a href="https://github.com/fastdemo/portfolio" target="_blank" rel="noreferrer">
          Repository <ArrowUpRightIcon />
        </a>
      </footer>
    </div>
  )
}
