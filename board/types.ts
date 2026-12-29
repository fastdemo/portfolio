export type TileId =
  | 'based'
  | 'work'
  | 'stack'
  | 'listening'
  | 'activity'
  | 'contact'
  | 'reading'
  | 'anime'
  | 'manga'

export const TILE_TITLES: Record<TileId, string> = {
  based: 'Based',
  work: 'Work',
  stack: 'Stack',
  listening: 'Listening',
  activity: 'Activity',
  contact: 'Contact',
  reading: 'Reading',
  anime: 'Anime',
  manga: 'Manga',
}
