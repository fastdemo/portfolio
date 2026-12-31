export type WidgetId = 'identity' | 'work' | 'activity' | 'listening' | 'stack' | 'based' | 'library'

export interface WidgetMeta {
  id: WidgetId
  title: string
  /** Accessible name used in the resting tile's trigger and close button. */
  triggerLabel: string
}

export const WIDGET_IDS: WidgetId[] = [
  'identity',
  'work',
  'activity',
  'listening',
  'stack',
  'based',
  'library',
]

export const WIDGETS: Record<WidgetId, WidgetMeta> = {
  identity: {
    id: 'identity',
    title: 'About',
    triggerLabel: 'Open About and identity details',
  },
  work: {
    id: 'work',
    title: 'Work',
    triggerLabel: 'Open Work details',
  },
  activity: {
    id: 'activity',
    title: 'Activity',
    triggerLabel: 'Open GitHub activity details',
  },
  listening: {
    id: 'listening',
    title: 'Listening',
    triggerLabel: 'Open Listening details',
  },
  stack: {
    id: 'stack',
    title: 'Stack',
    triggerLabel: 'Open Stack details',
  },
  based: {
    id: 'based',
    title: 'Based & Contact',
    triggerLabel: 'Open Based and Contact details',
  },
  library: {
    id: 'library',
    title: 'Library',
    triggerLabel: 'Open Library details',
  },
}

export function morphId(id: WidgetId): string {
  return `msc-morph-${id}`
}
