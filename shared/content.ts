import rawContent from './content/portfolio.json'

export interface StackGroup {
  id: string
  label: string
  items: string[]
}

export interface WorkLink {
  label: string
  url: string
}

export interface WorkItem {
  id: string
  title: string
  kind: string
  summary: string
  year: string
  tags: string[]
  cover: string
  links: WorkLink[]
}

export interface SocialLink {
  platform: string
  label: string
  handle: string
  url: string
}

export interface ReadItem {
  title: string
  author: string
  kind: string
  url: string
}

export interface ProfileContent {
  sample: boolean
  identity: {
    name: string
    avatarUrl: string
    github: {
      username: string
    }
  }
  about: string[]
  stack: StackGroup[]
  work: WorkItem[]
  socials: SocialLink[]
  contact: {
    email: string
  }
  location: {
    city: string
    country: string
    timezone: string
    latitude: number | null
    longitude: number | null
  }
  favorites: {
    song: {
      title: string
      artist: string
      artwork: string
      spotifyUrl: string
    }
    reads: ReadItem[]
    mal: {
      username: string
    }
  }
}

export interface DraftEntry {
  id: string
  number: string
  name: string
  form: string
  summary: string
  status: 'ready' | 'queued'
}

export interface DraftMeta {
  id: string
  number: string
  name: string
  form: string
  summary: string
}

export const content = rawContent as unknown as ProfileContent

export function filled(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.trim().length > 0
}
