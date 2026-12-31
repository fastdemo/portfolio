import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'

interface CountUpProps {
  value: number
  duration?: number
  delay?: number
  className?: string
}

const formatter = new Intl.NumberFormat('en-GB')

/**
 * React Bits-style CountUp, adapted locally: tabular-friendly numeric text,
 * ease-out rAF loop, and an instant final value for reduced motion.
 */
export function CountUp({ value, duration = 900, delay = 140, className }: CountUpProps) {
  const reduceMotion = useReducedMotion() === true
  const [display, setDisplay] = useState(() => (reduceMotion ? value : 0))
  const settledValue = useRef(reduceMotion ? value : 0)

  useEffect(() => {
    if (reduceMotion) {
      settledValue.current = value
      setDisplay(value)
      return
    }

    if (settledValue.current === value) {
      setDisplay(value)
      return
    }

    const from = settledValue.current
    let frame = 0
    let start: number | null = null

    const tick = (now: number) => {
      if (start === null) start = now
      const elapsed = now - start - delay
      if (elapsed < 0) {
        frame = window.requestAnimationFrame(tick)
        return
      }

      const progress = Math.min(1, elapsed / Math.max(duration, 1))
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = Math.round(from + (value - from) * eased)
      setDisplay(next)

      if (progress < 1) {
        frame = window.requestAnimationFrame(tick)
      } else {
        settledValue.current = value
        setDisplay(value)
      }
    }

    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [value, duration, delay, reduceMotion])

  return (
    <span className={className} aria-hidden="true">
      {formatter.format(display)}
    </span>
  )
}
