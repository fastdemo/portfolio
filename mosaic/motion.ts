import type { Transition } from 'motion/react'

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]

/** Shared-layout transition for the tile-to-sheet glass morph. */
export const MORPH_SPRING: Transition = {
  type: 'spring',
  stiffness: 280,
  damping: 32,
  mass: 0.9,
}

/** Quick fade/slide used when the shared-layout morph is not active. */
export const SHEET_TWEEN: Transition = {
  duration: 0.28,
  ease: EASE_OUT,
}

export const REDUCED_TWEEN: Transition = {
  duration: 0,
}
