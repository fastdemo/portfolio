const countFormatter = new Intl.NumberFormat('en-GB')

const dayLabelFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatCount(value: number): string {
  return countFormatter.format(value)
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function parseIsoDay(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!match) return null
  const date = new Date(`${match[1]}-${match[2]}-${match[3]}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDayLabel(iso: string, fallback = ''): string {
  const date = parseIsoDay(iso)
  return date ? dayLabelFormatter.format(date) : fallback || iso || '—'
}

export function formatShortDate(iso: string, fallback = '—'): string {
  const date = parseIsoDay(iso)
  return date ? dateFormatter.format(date) : fallback
}

export function formatTimestamp(value: string): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return dateFormatter.format(date)
}
