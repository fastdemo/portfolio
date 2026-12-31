const countFormatter = new Intl.NumberFormat('en-GB')

export function pad2(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0')
}

export function formatCount(value: number): string {
  return countFormatter.format(value)
}

function isoToUtcDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!match) return null
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatIsoDay(iso: string, options: Intl.DateTimeFormatOptions): string {
  const date = isoToUtcDate(iso)
  if (!date) return iso
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(date)
}

export function formatShortDate(iso: string): string {
  return formatIsoDay(iso, { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatDayLabel(iso: string): string {
  return formatIsoDay(iso, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatIsoMonth(iso: string): string {
  return formatIsoDay(iso, { month: 'short' }).replace(/^Sept$/, 'Sep')
}

export function formatTimestamp(value: string): string {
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

/** Full local date rendered in the configured IANA timezone. */
export function formatFullLocalDate(timeZone: string): string {
  const zone = timeZone.trim()
  if (!zone) return ''
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date())
  } catch {
    return ''
  }
}
