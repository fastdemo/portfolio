export type ChapterId =
  | 'about'
  | 'work'
  | 'activity'
  | 'stack'
  | 'based'
  | 'listening'
  | 'reading'
  | 'anime'
  | 'manga'
  | 'elsewhere'

export interface ChapterDef {
  id: ChapterId
  title: string
}

export const CHAPTERS: readonly ChapterDef[] = [
  { id: 'about', title: 'About' },
  { id: 'work', title: 'Work' },
  { id: 'activity', title: 'Activity' },
  { id: 'stack', title: 'Stack' },
  { id: 'based', title: 'Based' },
  { id: 'listening', title: 'Listening' },
  { id: 'reading', title: 'Reading' },
  { id: 'anime', title: 'Anime' },
  { id: 'manga', title: 'Manga' },
  { id: 'elsewhere', title: 'Elsewhere' },
]

export const CHAPTER_COUNT = CHAPTERS.length
export const STOP_DEGREES = 360 / CHAPTER_COUNT

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

export function mod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor
}

/** Shortest number of stops from one chapter to another on the circle. */
export function shortestStep(fromIndex: number, toIndex: number): number {
  const half = CHAPTER_COUNT / 2
  const raw = (toIndex - fromIndex + half) % CHAPTER_COUNT
  const wrapped = raw < 0 ? raw + CHAPTER_COUNT : raw
  return wrapped - half
}

export function chapterIndexFromHash(hash: string): number {
  const id = hash.replace(/^#/, '').toLowerCase()
  const index = CHAPTERS.findIndex((chapter) => chapter.id === id)
  return index >= 0 ? index : 0
}
