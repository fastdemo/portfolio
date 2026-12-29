export function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export const countFormatter = new Intl.NumberFormat('en-GB')

export function formatIsoDay(iso: string, options: Intl.DateTimeFormatOptions): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!match) return iso
  const date = new Date(`${match[1]}-${match[2]}-${match[3]}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(date)
}

export function formatIsoLong(iso: string): string {
  return formatIsoDay(iso, { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatGenerated(value: string): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function countOf(count: number, singular: string, plural: string): string {
  return `${pad(count)} ${count === 1 ? singular : plural}`
}
