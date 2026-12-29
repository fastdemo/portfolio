import { useEffect, useState } from 'react'
import { assetUrl, safeExternalUrl, tidy, withBase } from '../data'

export interface FavoriteEntry {
  key: string
  title: string
  image: string
  url: string
}

export interface MalFavorites {
  anime: FavoriteEntry[]
  manga: FavoriteEntry[]
}

export type MalState =
  | { status: 'unconfigured' }
  | { status: 'loading' }
  | { status: 'ready'; data: MalFavorites }
  | { status: 'error'; message: string }

const CACHE_TTL = 6 * 60 * 60 * 1000

function cacheKey(username: string): string {
  return `main-mal-favorites-v1:${username.toLowerCase()}`
}

function readCache(key: string): MalFavorites | null {
  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { savedAt: number; data: MalFavorites }
    if (!parsed || Date.now() - parsed.savedAt > CACHE_TTL) return null
    if (!Array.isArray(parsed.data?.anime) || !Array.isArray(parsed.data?.manga)) return null
    return parsed.data
  } catch {
    return null
  }
}

function imageFrom(value: unknown): string {
  if (!value || typeof value !== 'object') return ''
  const images = value as {
    webp?: { image_url?: unknown; large_image_url?: unknown }
    jpg?: { image_url?: unknown; large_image_url?: unknown }
  }
  const candidate =
    images.webp?.image_url ??
    images.webp?.large_image_url ??
    images.jpg?.image_url ??
    images.jpg?.large_image_url ??
    ''
  return typeof candidate === 'string' ? safeExternalUrl(candidate) : ''
}

function toEntry(raw: unknown, kind: 'anime' | 'manga', index: number): FavoriteEntry | null {
  if (!raw || typeof raw !== 'object') return null
  const outer = raw as Record<string, unknown>
  const nested = outer.entry && typeof outer.entry === 'object' ? (outer.entry as Record<string, unknown>) : outer
  const title = typeof nested.title === 'string' ? nested.title.trim() : ''
  if (!title) return null
  const id = typeof nested.mal_id === 'number' ? nested.mal_id : 0
  const url =
    safeExternalUrl(typeof nested.url === 'string' ? nested.url : '') ||
    (id ? `https://myanimelist.net/${kind}/${id}` : '')
  const image = imageFrom(nested.images) || imageFrom(outer.images)
  return { key: `${kind}-${id || 'item'}-${index}`, title, image, url }
}

function normalizeList(value: unknown, kind: 'anime' | 'manga'): FavoriteEntry[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item, index) => toEntry(item, kind, index))
    .filter((item): item is FavoriteEntry => item !== null)
}

function normalizeSampleList(value: unknown, kind: 'anime' | 'manga'): FavoriteEntry[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null
      const raw = item as Record<string, unknown>
      const title = typeof raw.title === 'string' ? raw.title.trim() : ''
      if (!title) return null
      return {
        key: typeof raw.key === 'string' && raw.key ? raw.key : `${kind}-sample-${index}`,
        title,
        image: assetUrl(typeof raw.image === 'string' ? raw.image : ''),
        url: safeExternalUrl(typeof raw.url === 'string' ? raw.url : ''),
      }
    })
    .filter((item): item is FavoriteEntry => item !== null)
}

export function useMalFavorites(usernameInput: string, sample = false) {
  const username = tidy(usernameInput).replace(/^@/, '')
  const [nonce, setNonce] = useState(0)
  const enabled = sample || Boolean(username)
  const [state, setState] = useState<MalState>(() => (enabled ? { status: 'loading' } : { status: 'unconfigured' }))

  useEffect(() => {
    if (!enabled) {
      setState({ status: 'unconfigured' })
      return
    }

    const key = cacheKey(username)
    if (!sample && nonce === 0) {
      const cached = readCache(key)
      if (cached) {
        setState({ status: 'ready', data: cached })
        return
      }
    }

    const controller = new AbortController()
    setState({ status: 'loading' })

    const requestUrl = sample
      ? withBase('data/mal-favorites.sample.json')
      : `https://api.jikan.moe/v4/users/${encodeURIComponent(username)}/favorites`

    fetch(requestUrl, { signal: controller.signal, cache: sample ? 'no-store' : 'default' })
      .then(async (response) => {
        if (!response.ok) {
          if (sample) throw new Error('Sample favorites are unavailable right now.')
          if (response.status === 404) throw new Error('MyAnimeList user not found.')
          if (response.status === 429) throw new Error('MyAnimeList rate limit reached. Try again shortly.')
          throw new Error('MyAnimeList favorites are unavailable right now.')
        }
        return (await response.json()) as {
          data?: { anime?: unknown; manga?: unknown }
          anime?: unknown
          manga?: unknown
        }
      })
      .then((payload) => {
        const data: MalFavorites = sample
          ? {
              anime: normalizeSampleList(payload.anime, 'anime'),
              manga: normalizeSampleList(payload.manga, 'manga'),
            }
          : {
              anime: normalizeList(payload.data?.anime, 'anime'),
              manga: normalizeList(payload.data?.manga, 'manga'),
            }
        setState({ status: 'ready', data })
        if (!sample) {
          try {
            window.sessionStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data }))
          } catch {
            // Caching is optional.
          }
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        const message = error instanceof Error ? error.message : 'MyAnimeList favorites are unavailable right now.'
        setState({ status: 'error', message })
      })

    return () => controller.abort()
  }, [enabled, username, sample, nonce])

  return {
    state,
    retry: () => setNonce((value) => value + 1),
  }
}
