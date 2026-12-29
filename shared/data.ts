export const BASE_URL = import.meta.env.BASE_URL

export function withBase(path = ''): string {
  return `${BASE_URL}${path.replace(/^\//, '')}`
}

export function tidy(value: string | null | undefined): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function safeExternalUrl(value: string | null | undefined): string {
  const raw = tidy(value)
  if (!raw) return ''
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : ''
  } catch {
    return ''
  }
}

export function assetUrl(value: string | null | undefined): string {
  const raw = tidy(value)
  if (!raw) return ''
  const external = safeExternalUrl(raw)
  if (external) return external
  return withBase(raw.replace(/^\/+/, ''))
}

export function githubAvatarUrl(username: string, configuredAvatar = ''): string {
  const avatar = assetUrl(configuredAvatar)
  if (avatar) return avatar
  const login = tidy(username)
  if (!login) return ''
  return `https://github.com/${encodeURIComponent(login)}.png?size=256`
}

export function githubProfileUrl(username: string): string {
  const login = tidy(username)
  return login ? `https://github.com/${encodeURIComponent(login)}` : ''
}

export function handleWithAt(handle: string): string {
  const value = tidy(handle)
  if (!value) return ''
  return value.startsWith('@') ? value : `@${value}`
}

export function xProfileUrl(handle: string): string {
  const value = tidy(handle).replace(/^@/, '')
  return value ? `https://x.com/${encodeURIComponent(value)}` : ''
}

export function spotifyTrackId(input: string): string {
  const value = tidy(input)
  if (!value) return ''
  const uri = /^spotify:track:([A-Za-z0-9]+)$/.exec(value)
  if (uri) return uri[1]
  try {
    const url = new URL(value)
    if (url.hostname !== 'open.spotify.com' && url.hostname !== 'play.spotify.com') return ''
    const match = /^\/track\/([A-Za-z0-9]+)\/?$/.exec(url.pathname)
    return match?.[1] ?? ''
  } catch {
    const match = /^[A-Za-z0-9]{16,}$/.exec(value)
    return match ? value : ''
  }
}
