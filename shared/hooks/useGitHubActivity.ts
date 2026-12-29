import { useEffect, useState } from 'react'
import { tidy, withBase } from '../data'

export interface ActivityDay {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

export interface ActivitySnapshot {
  username: string
  generatedAt: string
  total: number
  from: string
  to: string
  weeks: ActivityDay[][]
}

export type ActivityState =
  | { status: 'unconfigured' }
  | { status: 'loading' }
  | { status: 'ready'; data: ActivitySnapshot }
  | { status: 'error' }

function parseSnapshot(value: unknown, username: string): ActivitySnapshot | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Partial<ActivitySnapshot>
  if (raw.username !== username) return null
  if (!Array.isArray(raw.weeks) || raw.weeks.length === 0) return null
  if (typeof raw.total !== 'number' || typeof raw.from !== 'string' || typeof raw.to !== 'string') return null

  const weeks: ActivityDay[][] = []
  for (const week of raw.weeks) {
    if (!Array.isArray(week)) return null
    const days: ActivityDay[] = []
    for (const day of week) {
      if (!day || typeof day.date !== 'string' || typeof day.count !== 'number') return null
      const level = Math.max(0, Math.min(4, Math.round(day.level))) as ActivityDay['level']
      days.push({ date: day.date, count: day.count, level })
    }
    weeks.push(days)
  }

  return {
    username: raw.username,
    generatedAt: typeof raw.generatedAt === 'string' ? raw.generatedAt : '',
    total: raw.total,
    from: raw.from,
    to: raw.to,
    weeks,
  }
}

export function useGitHubActivity(usernameInput: string, sample = false) {
  const username = tidy(usernameInput).replace(/^@/, '')
  const [nonce, setNonce] = useState(0)
  const [state, setState] = useState<ActivityState>(() => (username ? { status: 'loading' } : { status: 'unconfigured' }))

  useEffect(() => {
    if (!username) {
      setState({ status: 'unconfigured' })
      return
    }

    const controller = new AbortController()
    setState({ status: 'loading' })
    const resource = sample ? 'data/github-activity.sample.json' : 'data/github-activity.json'

    fetch(withBase(resource), { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Activity request failed with ${response.status}`)
        return (await response.json()) as unknown
      })
      .then((payload) => {
        const snapshot = parseSnapshot(payload, username)
        if (!snapshot) throw new Error('Activity snapshot is missing or belongs to another user')
        setState({ status: 'ready', data: snapshot })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setState({ status: 'error' })
      })

    return () => controller.abort()
  }, [username, sample, nonce])

  return {
    state,
    retry: () => setNonce((value) => value + 1),
  }
}
