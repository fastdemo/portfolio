import { useEffect, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { CHAPTERS } from '../chapters'

interface ChapterIndexProps {
  active: string
  onSelect: (id: string) => void
}

export function ChapterIndex({ active, onSelect }: ChapterIndexProps) {
  const navRef = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const springProgress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 })
  const progress = reduce ? scrollYProgress : springProgress

  const activeChapter = CHAPTERS.find((chapter) => chapter.id === active) ?? CHAPTERS[0]
  const totalLabel = String(CHAPTERS.length).padStart(2, '0')

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    if (!window.matchMedia('(max-width: 959px)').matches) return
    const item = nav.querySelector<HTMLElement>(`[data-chapter="${active}"]`)
    if (!item) return
    const navRect = nav.getBoundingClientRect()
    const itemRect = item.getBoundingClientRect()
    const visible = itemRect.left >= navRect.left + 12 && itemRect.right <= navRect.right - 12
    if (visible) return
    const target = nav.scrollLeft + (itemRect.left + itemRect.width / 2) - (navRect.left + navRect.width / 2)
    nav.scrollTo({ left: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' })
  }, [active, reduce])

  return (
    <>
      <nav ref={navRef} className="fl-index" aria-label="Chapters">
        <div className="fl-index-inner">
          <p className="fl-index-label" aria-hidden="true">
            Contents
          </p>
          <div className="fl-index-list">
            <span className="fl-index-track" aria-hidden="true">
              <motion.span className="fl-index-fill" style={{ scaleY: progress }} />
            </span>
            {CHAPTERS.map((chapter) => {
              const isActive = chapter.id === active
              return (
                <button
                  key={chapter.id}
                  type="button"
                  data-chapter={chapter.id}
                  className={`fl-index-item${isActive ? ' fl-is-active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => onSelect(chapter.id)}
                >
                  <span className="fl-index-dot" aria-hidden="true" />
                  <span className="fl-index-num">{chapter.number}</span>
                  <span className="fl-index-name">{chapter.label}</span>
                </button>
              )
            })}
          </div>
          <p className="fl-index-foot" aria-hidden="true">
            <span>Folio</span>
            <span>
              {activeChapter.number} / {totalLabel}
            </span>
          </p>
        </div>
      </nav>
      <motion.span className="fl-progress" aria-hidden="true" style={{ scaleX: progress }} />
    </>
  )
}
