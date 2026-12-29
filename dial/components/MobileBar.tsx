import type { KeyboardEvent, RefObject } from 'react'
import { motion, type MotionValue } from 'motion/react'
import { ArrowRightIcon } from '../../shared/icons'
import { CHAPTERS, CHAPTER_COUNT, pad2 } from '../chapters'

interface MobileBarProps {
  activeIndex: number
  rotation: MotionValue<number>
  railRef: RefObject<HTMLDivElement | null>
  onSelect: (index: number) => void
  onStep: (direction: -1 | 1) => void
  onRailKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
}

const MINI_TICKS = Array.from({ length: CHAPTER_COUNT }, (_, index) => {
  const angle = (index * Math.PI * 2) / CHAPTER_COUNT
  return {
    index,
    x1: 32 + Math.sin(angle) * 27,
    y1: 32 - Math.cos(angle) * 27,
    x2: 32 + Math.sin(angle) * 21.5,
    y2: 32 - Math.cos(angle) * 21.5,
  }
})

export function MobileBar({ activeIndex, rotation, railRef, onSelect, onStep, onRailKeyDown }: MobileBarProps) {
  const chapter = CHAPTERS[activeIndex]
  const prev = CHAPTERS[(activeIndex - 1 + CHAPTER_COUNT) % CHAPTER_COUNT]
  const next = CHAPTERS[(activeIndex + 1) % CHAPTER_COUNT]

  return (
    <div className="dl-mobilebar">
      <div className="dl-mstrip">
        <span className="dl-mini" aria-hidden="true">
          <svg viewBox="0 0 64 64" className="dl-mini-ring">
            <circle cx="32" cy="32" r="27" className="dl-mini-circle" />
            <circle cx="32" cy="32" r="15" className="dl-mini-inner" />
            {MINI_TICKS.map((tick) => (
              <line
                key={tick.index}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                className="dl-mini-tick"
              />
            ))}
          </svg>
          <motion.span className="dl-mini-needle" style={{ rotate: rotation }}>
            <svg viewBox="0 0 64 64">
              <line x1="32" y1="33" x2="32" y2="8" className="dl-mini-needle-line" />
            </svg>
          </motion.span>
          <span className="dl-mini-pivot" />
        </span>

        <div className="dl-mstrip-text">
          <p className="dl-mstrip-kicker dl-nums">
            Chapter {pad2(activeIndex + 1)} / {CHAPTER_COUNT}
          </p>
          <p className="dl-mstrip-title">{chapter.title}</p>
        </div>

        <div className="dl-mstrip-nav" role="group" aria-label="Previous and next chapter">
          <button
            type="button"
            className="dl-mbtn"
            aria-label={`Previous chapter: ${prev.title}`}
            onClick={() => onStep(-1)}
          >
            <ArrowRightIcon className="dl-icon-flip" />
          </button>
          <button
            type="button"
            className="dl-mbtn"
            aria-label={`Next chapter: ${next.title}`}
            onClick={() => onStep(1)}
          >
            <ArrowRightIcon />
          </button>
        </div>
      </div>

      <div className="dl-rail" ref={railRef} role="group" aria-label="Chapters" onKeyDown={onRailKeyDown}>
        {CHAPTERS.map((item, index) => {
          const active = index === activeIndex
          return (
            <button
              key={item.id}
              type="button"
              data-tab={item.id}
              className={`dl-rail-tab ${active ? 'is-active' : ''}`}
              aria-current={active ? 'true' : undefined}
              onClick={() => onSelect(index)}
            >
              <span className="dl-rail-num dl-nums">{pad2(index + 1)}</span>
              <span className="dl-rail-label">{item.title}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
