import type { RefObject } from 'react'
import { motion } from 'motion/react'
import { NAV_SPRING } from '../motion'
import type { SectionId, SectionMeta } from '../sections'

interface SectionNavProps {
  sections: SectionMeta[]
  active: SectionId
  onSelect: (id: SectionId) => void
  navRef: RefObject<HTMLElement | null>
  reduceMotion: boolean
}

export function SectionNav({ sections, active, onSelect, navRef, reduceMotion }: SectionNavProps) {
  return (
    <nav className="lns-nav lns-glass" aria-label="Portfolio sections" ref={navRef}>
      <ol className="lns-nav-list">
        {sections.map((section) => {
          const current = section.id === active
          return (
            <li className="lns-nav-item" key={section.id}>
              <button
                type="button"
                className={`lns-nav-stop ${current ? 'is-active' : ''}`}
                data-section={section.id}
                aria-current={current ? 'true' : undefined}
                aria-controls="lns-lens"
                onClick={() => onSelect(section.id)}
              >
                {current ? (
                  <motion.span
                    layoutId="lns-nav-lens"
                    className="lns-nav-lens"
                    aria-hidden="true"
                    transition={reduceMotion ? { duration: 0 } : NAV_SPRING}
                  />
                ) : null}
                <span className="lns-nav-num" aria-hidden="true">
                  {section.number}
                </span>
                <span className="lns-nav-label">{section.label}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
