import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { RefreshIcon } from '../../shared/icons'
import { CollapseIcon, ExpandIcon } from '../icons'
import { EASE_OUT } from '../motion'
import type { TileId } from '../types'

interface TileProps {
  id: TileId
  ink?: boolean
  focused: boolean
  labelledBy: string
  children: ReactNode
}

export function Tile({ id, ink = false, focused, labelledBy, children }: TileProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.section
      id={`brd-tile-${id}`}
      layout={!reduceMotion}
      transition={{ duration: 0.42, ease: EASE_OUT }}
      className={`brd-tile brd-tile--${id}${ink ? ' brd-tile--ink' : ''}${focused ? ' is-focused' : ''}`}
      aria-labelledby={labelledBy}
    >
      <motion.div layout={!reduceMotion} transition={{ duration: 0.42, ease: EASE_OUT }} className="brd-tile-inner">
        {children}
      </motion.div>
    </motion.section>
  )
}

interface TileHeadProps {
  id: TileId
  kicker: ReactNode
  kickerId?: string
  title: ReactNode
  titleId: string
  focused: boolean
  onToggleFocus: (id: TileId) => void
  focusLabel?: string
}

export function TileHead({
  id,
  kicker,
  kickerId,
  title,
  titleId,
  focused,
  onToggleFocus,
  focusLabel,
}: TileHeadProps) {
  const label = focusLabel ?? (typeof title === 'string' ? title : id)

  return (
    <header className="brd-head">
      <div className="brd-head-text">
        <p className="brd-kicker" id={kickerId}>
          {kicker}
        </p>
        <h2 className="brd-title" id={titleId}>
          {title}
        </h2>
      </div>
      <button
        type="button"
        id={`brd-focus-btn-${id}`}
        className="brd-focus-btn"
        onClick={() => onToggleFocus(id)}
        aria-label={focused ? `Return to board from ${label}` : `Focus ${label} tile`}
        aria-expanded={focused}
      >
        {focused ? <CollapseIcon /> : <ExpandIcon />}
        <span>{focused ? 'Back to board' : 'Focus'}</span>
        {focused ? (
          <kbd className="brd-kbd" aria-hidden="true">
            Esc
          </kbd>
        ) : null}
      </button>
    </header>
  )
}

export function Kicker({ label, meta }: { label: string; meta?: string }) {
  return (
    <>
      <span>{label}</span>
      {meta !== undefined ? (
        <>
          <span className="brd-kicker-dot" aria-hidden="true">
            {' · '}
          </span>
          <span className="brd-kicker-meta">{meta}</span>
        </>
      ) : null}
    </>
  )
}

interface EmptyFrameProps {
  left: string
  right: string
  caption?: string
}

export function EmptyFrame({ left, right, caption }: EmptyFrameProps) {
  return (
    <div className="brd-empty">
      <div className="brd-empty-top">
        <span>{left}</span>
        <span>{right}</span>
      </div>
      <div className="brd-empty-mark" aria-hidden="true">
        —
      </div>
      {caption ? <p className="brd-empty-caption">{caption}</p> : null}
    </div>
  )
}

interface NoticeProps {
  message: string
  onRetry?: () => void
}

export function Notice({ message, onRetry }: NoticeProps) {
  return (
    <div className="brd-notice" role="status">
      <span className="brd-notice-text">{message}</span>
      {onRetry ? (
        <button type="button" className="brd-retry" onClick={onRetry}>
          <RefreshIcon />
          Retry
        </button>
      ) : null}
    </div>
  )
}
