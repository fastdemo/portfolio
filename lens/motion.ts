export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]

export const NAV_SPRING = { type: 'spring', stiffness: 420, damping: 36, mass: 0.8 } as const

/* Timed (not spring) so the shared heading plate settles and unmounts promptly. */
export const HEADING_MORPH = { duration: 0.34, ease: EASE_OUT } as const
