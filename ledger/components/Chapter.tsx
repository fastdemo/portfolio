import type { ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { EASE_OUT } from '../motion'

interface ChapterProps {
  id: string
  number: string
  title: string
  kicker: ReactNode
  open: boolean
  onToggle: () => void
  children: ReactNode
}

export function Chapter({ id, number, title, kicker, open, onToggle, children }: ChapterProps) {
  const reduceMotion = useReducedMotion()
  const buttonId = `chapter-button-${id}`
  const panelId = `chapter-${id}`

  return (
    <section className={`ldg-chapter ${open ? 'is-open' : ''}`}>
      <h2 className="ldg-chapter-heading">
        <button
          type="button"
          id={buttonId}
          className="ldg-chapter-trigger"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="ldg-chapter-num">{number}</span>
          <span className="ldg-chapter-label">
            <span className="ldg-chapter-title">{title}</span>
            <span className="ldg-chapter-kicker">{kicker}</span>
          </span>
          <span className="ldg-chapter-toggle" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </h2>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="panel"
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            className="ldg-chapter-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: reduceMotion ? 0 : 0.42, ease: EASE_OUT },
              opacity: { duration: reduceMotion ? 0 : 0.22, ease: 'easeOut' },
            }}
          >
            <div className="ldg-chapter-inner">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  )
}
