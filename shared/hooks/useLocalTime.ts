import { useEffect, useMemo, useState } from 'react'
import { tidy } from '../data'

export interface LocalTime {
  time: string
  date: string
  hour: number
}

export function useLocalTime(timeZone: string): LocalTime | null {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000)
    return () => window.clearInterval(timer)
  }, [])

  return useMemo(() => {
    const zone = tidy(timeZone)
    if (!zone) return null
    try {
      const time = new Intl.DateTimeFormat('en-GB', {
        timeZone: zone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(now)
      const date = new Intl.DateTimeFormat('en-GB', {
        timeZone: zone,
        weekday: 'short',
        day: '2-digit',
        month: 'short',
      }).format(now)
      const hour = Number(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: zone,
          hour: '2-digit',
          hour12: false,
        }).format(now),
      )
      return { time, date, hour }
    } catch {
      return null
    }
  }, [now, timeZone])
}
