import { useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react'
import type { ActivityDay, ActivityState } from '../../shared/hooks'
import { EmptyFrame } from './EmptyFrame'
import { Notice } from './Notice'

interface ActivityPanelProps {
  state: ActivityState
  retry: () => void
}

const PLACEHOLDER_WEEKS = 53
const countFormatter = new Intl.NumberFormat('en-GB')

function formatIsoDay(iso: string, options: Intl.DateTimeFormatOptions): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!match) return iso
  const date = new Date(`${match[1]}-${match[2]}-${match[3]}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(date)
}

function formatUpdated(value: string): string {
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

function locateDay(weeks: ActivityDay[][], date: string | null): { week: number; day: number } {
  if (date) {
    for (let week = 0; week < weeks.length; week += 1) {
      const day = weeks[week].findIndex((entry) => entry.date === date)
      if (day >= 0) return { week, day }
    }
  }
  const week = weeks.length - 1
  return { week, day: Math.max(0, (weeks[week]?.length ?? 1) - 1) }
}

export function ActivityPanel({ state, retry }: ActivityPanelProps) {
  const [activeDate, setActiveDate] = useState<string | null>(null)
  const [focused, setFocused] = useState(false)
  const hovered = useRef(false)

  const ready = state.status === 'ready' ? state.data : null

  const activeDay = useMemo(() => {
    if (!ready || !activeDate) return null
    for (const week of ready.weeks) {
      const found = week.find((day) => day.date === activeDate)
      if (found) return found
    }
    return null
  }, [ready, activeDate])

  const monthMarkers = useMemo(() => {
    if (!ready) return []
    const markers: Array<{ week: number; label: string }> = []
    let lastMonth = -1
    ready.weeks.forEach((week, weekIndex) => {
      const first = week[0]
      if (!first) return
      const month = Number(first.date.slice(5, 7))
      const lastWeek = markers.length ? markers[markers.length - 1].week : -10
      if (month !== lastMonth && weekIndex - lastWeek >= 3) {
        markers.push({ week: weekIndex, label: formatIsoDay(first.date, { month: 'short' }) })
        lastMonth = month
      }
    })
    return markers
  }, [ready])

  if (state.status === 'error') {
    return <Notice message="GitHub activity is unavailable." onRetry={retry} />
  }

  if (state.status === 'unconfigured') {
    return <EmptyFrame left="GitHub" right="Activity" note="No GitHub username set." />
  }

  const loading = state.status === 'loading'
  const fromLabel = ready ? formatIsoDay(ready.from, { day: '2-digit', month: 'short', year: 'numeric' }) : ''
  const toLabel = ready ? formatIsoDay(ready.to, { day: '2-digit', month: 'short', year: 'numeric' }) : ''
  const updatedLabel = ready ? formatUpdated(ready.generatedAt) : ''

  const totalLabel = ready ? countFormatter.format(ready.total) : '—'
  const readout = ready
    ? activeDay
      ? `${formatIsoDay(activeDay.date, {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })} · ${countFormatter.format(activeDay.count)} ${activeDay.count === 1 ? 'contribution' : 'contributions'}`
      : `${fromLabel} — ${toLabel}`
    : loading
      ? 'Loading'
      : '—'

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!ready) return
    const weeks = ready.weeks
    const maxWeek = weeks.length - 1
    let { week, day } = locateDay(weeks, activeDate)
    let handled = true

    switch (event.key) {
      case 'ArrowLeft':
        week = Math.max(0, week - 1)
        break
      case 'ArrowRight':
        week = Math.min(maxWeek, week + 1)
        break
      case 'ArrowUp':
        day = Math.max(0, day - 1)
        break
      case 'ArrowDown':
        day = Math.min((weeks[week]?.length ?? 1) - 1, day + 1)
        break
      case 'Home':
        week = 0
        day = 0
        break
      case 'End':
        week = maxWeek
        day = (weeks[maxWeek]?.length ?? 1) - 1
        break
      default:
        handled = false
    }

    if (!handled) return
    event.preventDefault()
    const clamped = Math.min(day, (weeks[week]?.length ?? 1) - 1)
    const next = weeks[week]?.[clamped]
    if (next) setActiveDate(next.date)
  }

  function handlePointerOver(event: PointerEvent<HTMLDivElement>) {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')
    if (!target) return
    const date = target.dataset.date ?? ''
    if (date && date !== activeDate) setActiveDate(date)
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    setFocused(false)
    if (!hovered.current) setActiveDate(null)
  }

  return (
    <div className="dl-activity">
      <div className="dl-activity-head" aria-hidden={!ready}>
        <p className="dl-activity-total">
          {ready ? (
            <span className="dl-activity-num dl-nums">{totalLabel}</span>
          ) : (
            <span className="dl-skeleton dl-activity-skeleton" aria-hidden="true" />
          )}
          <span className="dl-activity-unit">contributions</span>
        </p>
        <p className="dl-activity-readout dl-nums" id="dl-activity-readout" aria-live="polite">
          {readout}
        </p>
      </div>

      {loading ? <p className="sr-only">Loading GitHub activity.</p> : null}

      <div className="dl-chart-scroll">
        <div className="dl-chart-inner">
          {ready ? (
            <div className="dl-months" aria-hidden="true">
              {ready.weeks.map((_, weekIndex) => {
                const marker = monthMarkers.find((entry) => entry.week === weekIndex)
                return (
                  <span className="dl-month-col" key={weekIndex}>
                    {marker ? <span className="dl-month">{marker.label}</span> : null}
                  </span>
                )
              })}
            </div>
          ) : null}

          {ready ? (
            <div
              className="dl-chart"
              role="group"
              tabIndex={0}
              aria-label={`GitHub contribution calendar for @${ready.username}, ${fromLabel} to ${toLabel}: ${countFormatter.format(
                ready.total,
              )} contributions. Use arrow keys to read individual days.`}
              aria-describedby="dl-activity-readout"
              onKeyDown={handleKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={handleBlur}
              onPointerEnter={() => {
                hovered.current = true
              }}
              onPointerLeave={() => {
                hovered.current = false
                if (!focused) setActiveDate(null)
              }}
              onPointerOver={handlePointerOver}
            >
              {ready.weeks.map((week, weekIndex) => (
                <div className="dl-week" key={weekIndex}>
                  {week.map((day) => (
                    <span
                      key={day.date}
                      className={`dl-cell dl-lvl-${day.level} ${activeDate === day.date ? 'is-active' : ''}`}
                      data-date={day.date}
                      data-count={day.count}
                    />
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="dl-chart dl-chart--pending" aria-hidden="true" aria-busy={loading}>
              {Array.from({ length: PLACEHOLDER_WEEKS }, (_, weekIndex) => (
                <div className="dl-week" key={weekIndex}>
                  {Array.from({ length: 7 }, (_, dayIndex) => (
                    <span className="dl-cell dl-cell--pending" key={dayIndex} />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="dl-activity-foot">
        <span>
          {ready ? `GitHub @${ready.username}${updatedLabel ? ` · updated ${updatedLabel}` : ''}` : 'GitHub'}
        </span>
        {ready ? (
          <span className="dl-legend" aria-hidden="true">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} className={`dl-legend-cell dl-lvl-${level}`} />
            ))}
            <span>More</span>
          </span>
        ) : null}
      </div>
    </div>
  )
}
