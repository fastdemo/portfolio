import type { CSSProperties, ReactNode } from 'react'
import { motion } from 'motion/react'
import { MORPH_SPRING } from '../motion'
import { WIDGETS, morphId, type WidgetId } from '../widgets'
import { ExpandIcon } from '../icons'

interface GlassTileProps {
  id: WidgetId
  index: number
  labelledBy: string
  morph: boolean
  onOpen: (id: WidgetId, trigger: HTMLButtonElement) => void
  children: ReactNode
}

export function GlassTile({ id, index, labelledBy, morph, onOpen, children }: GlassTileProps) {
  const meta = WIDGETS[id]
  const style = { '--msc-i': index } as CSSProperties

  return (
    <motion.article
      className={`msc-tile msc-tile--${id}`}
      style={style}
      aria-labelledby={labelledBy}
      data-widget={id}
    >
      <motion.div
        className="msc-tile-surface msc-sheen-host"
        layoutId={morph ? morphId(id) : undefined}
        transition={MORPH_SPRING}
      >
        <span className="msc-sheen" aria-hidden="true" />
        <div className="msc-tile-content">{children}</div>
        <button
          id={`msc-trigger-${id}`}
          type="button"
          className="msc-tile-hit"
          aria-label={meta.triggerLabel}
          aria-haspopup="dialog"
          onClick={(event) => onOpen(id, event.currentTarget)}
        />
      </motion.div>
    </motion.article>
  )
}

interface TileHeadProps {
  id: string
  title: string
  meta?: ReactNode
  className?: string
}

/** Shared resting-tile heading row with a quiet expand affordance. */
export function TileHead({ id, title, meta, className }: TileHeadProps) {
  return (
    <div className={`msc-tile-head${className ? ` ${className}` : ''}`}>
      <div className="msc-tile-head-main">
        <h2 id={id} className="msc-tile-title">
          {title}
        </h2>
        {meta ? <span className="msc-tile-meta">{meta}</span> : null}
      </div>
      <span className="msc-tile-open" aria-hidden="true">
        <ExpandIcon />
      </span>
    </div>
  )
}
