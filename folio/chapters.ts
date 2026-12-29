export interface Chapter {
  id: string
  number: string
  label: string
}

export const CHAPTERS: Chapter[] = [
  { id: 'fl-cover', number: '00', label: 'Cover' },
  { id: 'fl-work', number: '01', label: 'Work' },
  { id: 'fl-activity', number: '02', label: 'Activity' },
  { id: 'fl-stack', number: '03', label: 'Stack' },
  { id: 'fl-based', number: '04', label: 'Based' },
  { id: 'fl-listening', number: '05', label: 'Listening' },
  { id: 'fl-reading', number: '06', label: 'Reading' },
  { id: 'fl-anime', number: '07', label: 'Anime' },
  { id: 'fl-manga', number: '08', label: 'Manga' },
  { id: 'fl-elsewhere', number: '09', label: 'Elsewhere' },
]

export const CHAPTER_IDS: readonly string[] = CHAPTERS.map((chapter) => chapter.id)
