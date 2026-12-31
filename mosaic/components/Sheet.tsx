import {
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { CloseIcon } from '../icons'
import { EASE_OUT, MORPH_SPRING, REDUCED_TWEEN, SHEET_TWEEN } from '../motion'
import { morphId, type WidgetId } from '../widgets'

interface SheetProps {
  widget: WidgetId
  title: string
  sample: boolean
  morph: boolean
  reduceMotion: boolean
  onClose: () => void
  children: ReactNode
}

const FOCUSABLE = 'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'

function isTabbable(element: HTMLElement): boolean {
  if (element.hasAttribute('disabled')) return false
  if (element.tabIndex < 0) return false
  if (element.closest('[inert]')) return false
  const rect = element.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return false
  return window.getComputedStyle(element).visibility !== 'hidden'
}

function isBackdropTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  return target.classList.contains('msc-backdrop') || target.classList.contains('msc-overlay')
}

/**
 * Single focused glass sheet. Portaled outside #root so the app can be made
 * inert, scroll-locked, and focus-trapped without affecting the sheet itself.
 */
export function Sheet({ widget, title, sample, morph, reduceMotion, onClose, children }: SheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const pressStartedOnBackdrop = useRef(false)
  const titleId = `msc-sheet-title-${widget}`

  // Lock the page and make the app inert while the sheet is mounted.
  useLayoutEffect(() => {
    const root = document.getElementById('root')
    const html = document.documentElement
    const scrollbar = Math.max(0, window.innerWidth - html.clientWidth)

    html.classList.add('msc-lock')
    if (root) {
      root.setAttribute('inert', '')
      if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`
    }
    closeRef.current?.focus({ preventScroll: true })

    return () => {
      html.classList.remove('msc-lock')
      if (root) {
        root.removeAttribute('inert')
        root.style.paddingRight = ''
      }
    }
  }, [])

  // Escape to close and a focus trap inside the dialog.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onClose()
        return
      }

      if (event.key !== 'Tab') return
      const sheet = sheetRef.current
      if (!sheet) return

      const items = Array.from(sheet.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(isTabbable)
      if (items.length === 0) {
        event.preventDefault()
        sheet.focus({ preventScroll: true })
        return
      }

      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      const activeInside = active instanceof Node && sheet.contains(active)

      if (event.shiftKey) {
        if (active === first || !activeInside) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !activeInside) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown, true)
    return () => document.removeEventListener('keydown', handleKeyDown, true)
  }, [onClose])

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    pressStartedOnBackdrop.current = isBackdropTarget(event.target)
  }

  function handleClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (pressStartedOnBackdrop.current && isBackdropTarget(event.target)) onClose()
    pressStartedOnBackdrop.current = false
  }

  const reduced = reduceMotion
  const outerInitial = morph
    ? false
    : reduced
      ? { opacity: 0 }
      : { opacity: 0, y: 26, scale: 0.985 }
  const outerAnimate = { opacity: 1, y: 0, scale: 1 }
  const outerExit = morph
    ? {
        opacity: 0,
        transition: { duration: reduced ? 0 : 0.22, ease: EASE_OUT },
      }
    : reduced
      ? { opacity: 0, transition: REDUCED_TWEEN }
      : {
          opacity: 0,
          y: 18,
          scale: 0.99,
          transition: SHEET_TWEEN,
        }

  return createPortal(
    <div
      className="msc-overlay"
      data-msc-overlay=""
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <motion.div
        className="msc-backdrop"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : 0.24, ease: EASE_OUT }}
      />

      <div className="msc-sheet-positioner">
        <motion.div
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-widget={widget}
          className="msc-sheet msc-sheen-host"
          tabIndex={-1}
          layoutId={morph ? morphId(widget) : undefined}
          transition={morph ? MORPH_SPRING : reduced ? REDUCED_TWEEN : SHEET_TWEEN}
          initial={outerInitial}
          animate={outerAnimate}
          exit={outerExit}
        >
          <span className="msc-sheen" aria-hidden="true" />
          <motion.div
            className="msc-sheet-inner"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: {
                duration: reduced ? 0 : 0.22,
                delay: reduced ? 0 : morph ? 0.12 : 0.04,
                ease: 'easeOut',
              },
            }}
            exit={{
              opacity: 0,
              transition: { duration: reduced ? 0 : 0.1, ease: 'easeIn' },
            }}
          >
            <header className="msc-sheet-head">
              <div className="msc-sheet-heading">
                <h2 id={titleId} className="msc-sheet-title">
                  {title}
                </h2>
              </div>
              <div className="msc-sheet-actions">
                {sample ? (
                  <span
                    className="msc-sample msc-sample--sheet"
                    title="Placeholder content. Replace it in shared/content/portfolio.json."
                  >
                    <span className="msc-sample-mark" aria-hidden="true" />
                    Sample content
                  </span>
                ) : null}
                <button
                  ref={closeRef}
                  type="button"
                  className="msc-sheet-close"
                  aria-label={`Close ${title}`}
                  onClick={onClose}
                >
                  <CloseIcon />
                </button>
              </div>
            </header>
            <div className="msc-sheet-body">{children}</div>
          </motion.div>
        </motion.div>
      </div>
    </div>,
    document.body,
  )
}
