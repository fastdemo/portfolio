export type SectionId =
  | 'about'
  | 'work'
  | 'activity'
  | 'stack'
  | 'listening'
  | 'reading'
  | 'anime'
  | 'manga'
  | 'elsewhere'
  | 'based'

export interface SectionMeta {
  id: SectionId
  number: string
  label: string
  title: string
  eyebrow: string
  note: string
}
