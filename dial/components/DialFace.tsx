import type { KeyboardEvent, PointerEvent, RefObject } from 'react'
import { motion, type MotionValue } from 'motion/react'
import type { LocalTime } from '../../shared/hooks'
import { ArrowRightIcon } from '../../shared/icons'
import { CHAPTERS, CHAPTER_COUNT, pad2 } from '../chapters'

interface DialFaceProps {
  displayIndex: number
  committedIndex: number
  rotation: MotionValue<number>
  localTime: LocalTime | null
  dragging: boolean
  dialRef: RefObject<HTMLDivElement | null>
  stopRefs: RefObject<Array<HTMLButtonElement | null>>
  onSelect: (index: number) => void
  onStep: (direction: -1 | 1) => void
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void
  onPointerUp: (event: PointerEvent<HTMLDivElement>) => void
  onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void
}

const RING_OUTER = 186
const RING_TICKS = Array.from({ length: 120 }, (_, index) => {
  const angle = (index * 3 * Math.PI) / 180
  const major = index % 12 === 0
  const medium = !major && index % 5 === 0
  const length = major ? 16 : medium ? 10 : 5
  const outer = RING_OUTER
  const inner = outer - length
  return {
    index,
    major,
    medium,
    x1: 300 + Math.sin(angle) * outer,
    y1: 300 - Math.cos(angle) * outer,
    x2: 300 + Math.sin(angle) * inner,
    y2: 300 - Math.cos(angle) * inner,
  }
})

const STOP_LAYOUT = CHAPTERS.map((chapter, index) => {
  const radians = ((-90 + index * (360 / CHAPTER_COUNT)) * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  const side: 'right' | 'left' | 'top' | 'bottom' =
    cos > 0.3 ? 'right' : cos < -0.3 ? 'left' : sin < 0 ? 'top' : 'bottom'
  return {
    ...chapter,
    index,
    side,
    left: 50 + cos * 36,
    top: 50 + sin * 36,
  }
})

export function DialFace({
  displayIndex,
  committedIndex,
  rotation,
  localTime,
  dragging,
  dialRef,
  stopRefs,
  onSelect,
  onStep,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: DialFaceProps) {
  const prev = CHAPTERS[(committedIndex - 1 + CHAPTER_COUNT) % CHAPTER_COUNT]
  const next = CHAPTERS[(committedIndex + 1) % CHAPTER_COUNT]

  return (
    <div className="dl-instrument">
      <div
        ref={dialRef}
        className={`dl-dial ${dragging ? 'is-dragging' : ''}`}
        role="group"
        aria-label="Chapter dial. Use the arrow keys, Home, and End to move between chapters."
        aria-describedby="dl-dial-hint"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <svg className="dl-ring" viewBox="0 0 600 600" aria-hidden="true">
          <circle cx="300" cy="300" r="186" className="dl-ring-line" />
          {RING_TICKS.map((tick) => (
            <line
              key={tick.index}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              className={tick.major ? 'dl-tick dl-tick--major' : tick.medium ? 'dl-tick dl-tick--medium' : 'dl-tick'}
            />
          ))}
          <circle cx="300" cy="300" r="166" className="dl-ring-faint" />
          <circle cx="300" cy="300" r="150" className="dl-ring-soft" />
        </svg>

        <motion.div className="dl-needle-layer" style={{ rotate: rotation }} aria-hidden="true">
          <svg viewBox="0 0 600 600">
            <line x1="300" y1="151" x2="300" y2="124" className="dl-needle-line" />
            <path d="M300 110 L294.5 125 L305.5 125 Z" className="dl-needle-tip" />
          </svg>
        </motion.div>

        {STOP_LAYOUT.map((stop) => {
          const highlighted = displayIndex === stop.index
          const current = committedIndex === stop.index
          return (
            <button
              key={stop.id}
              ref={(node) => {
                stopRefs.current[stop.index] = node
              }}
              type="button"
              className={`dl-stop dl-stop--${stop.side} ${highlighted ? 'is-active' : ''}`}
              style={{ left: `${stop.left}%`, top: `${stop.top}%` }}
              aria-label={`${pad2(stop.index + 1)} ${stop.title}`}
              aria-current={current ? 'true' : undefined}
              onClick={() => onSelect(stop.index)}
            >
              <span className="dl-stop-mark dl-nums">{pad2(stop.index + 1)}</span>
              <span className="dl-stop-label">{stop.title}</span>
            </button>
          )
        })}

        <div className="dl-hub" aria-hidden="true">
          <p className="dl-hub-kicker dl-nums">
            {pad2(displayIndex + 1)} / {CHAPTER_COUNT}
          </p>
          <p className="dl-hub-title">{CHAPTERS[displayIndex].title}</p>
          <span className="dl-hub-rule" />
          <p className="dl-hub-time dl-nums">
            <span className="dl-hub-time-label">Local</span>
            <span>{localTime ? localTime.time : '—'}</span>
          </p>
        </div>
      </div>

      <div className="dl-transport" role="group" aria-label="Previous and next chapter">
        <button
          type="button"
          className="dl-transport-btn"
          aria-label={`Previous chapter: ${prev.title}`}
          onClick={() => onStep(-1)}
        >
          <ArrowRightIcon className="dl-icon-flip" />
          <span>Previous</span>
        </button>
        <span className="dl-transport-index dl-nums" aria-hidden="true">
          <span>
            {pad2(committedIndex + 1)} <span className="dl-transport-slash">/</span> {CHAPTER_COUNT}
          </span>
        </span>
        <button
          type="button"
          className="dl-transport-btn"
          aria-label={`Next chapter: ${next.title}`}
          onClick={() => onStep(1)}
        >
          <span>Next</span>
          <ArrowRightIcon />
        </button>
      </div>

      <p className="dl-hint" id="dl-dial-hint">
        Drag, scroll, or use arrow keys
      </p>
    </div>
  )
}
