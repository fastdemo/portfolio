export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface ActiveScroll {
  frame: number
  cleanup: () => void
}

let activeScroll: ActiveScroll | null = null

function cancelActiveScroll(): void {
  if (!activeScroll) return
  window.cancelAnimationFrame(activeScroll.frame)
  activeScroll.cleanup()
  activeScroll = null
}

function easeInOutCubic(progress: number): number {
  return progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2
}

const INTERRUPT_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

/**
 * Jump to a chapter with a short eased scroll that lands exactly under the fixed chrome.
 * Interrupted by user scrolling; instant under prefers-reduced-motion.
 */
export function scrollToChapter(id: string, moveFocus = true): void {
  const element = document.getElementById(id)
  if (!element) return

  if (moveFocus) element.focus({ preventScroll: true })
  try {
    window.history.replaceState(null, '', `#${id}`)
  } catch {
    // History updates are optional in restricted contexts.
  }

  const main = document.getElementById('fl-main')
  const chrome = main ? parseFloat(window.getComputedStyle(main).paddingTop) || 0 : 0
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  const target = Math.min(
    maxScroll,
    Math.max(0, element.getBoundingClientRect().top + window.scrollY - chrome),
  )
  const start = window.scrollY

  cancelActiveScroll()

  if (prefersReducedMotion() || Math.abs(target - start) < 2) {
    window.scrollTo(0, target)
    return
  }

  const distance = Math.abs(target - start)
  const duration = Math.min(700, Math.max(320, 260 + Math.sqrt(distance) * 4.2))
  const startedAt = window.performance.now()

  const step = (now: number) => {
    if (!activeScroll) return
    const progress = Math.min(1, (now - startedAt) / duration)
    window.scrollTo(0, Math.round(start + (target - start) * easeInOutCubic(progress)))
    if (progress < 1) {
      activeScroll.frame = window.requestAnimationFrame(step)
    } else {
      activeScroll.cleanup()
      activeScroll = null
    }
  }

  const onWheel = () => cancelActiveScroll()
  const onTouch = () => cancelActiveScroll()
  const onKey = (event: KeyboardEvent) => {
    if (INTERRUPT_KEYS.has(event.key)) cancelActiveScroll()
  }

  const cleanup = () => {
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('touchstart', onTouch)
    window.removeEventListener('keydown', onKey)
  }

  activeScroll = { frame: window.requestAnimationFrame(step), cleanup }
  window.addEventListener('wheel', onWheel, { passive: true })
  window.addEventListener('touchstart', onTouch, { passive: true })
  window.addEventListener('keydown', onKey)
}
