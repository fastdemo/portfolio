import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import type { ActivityDay, ActivitySnapshot, ActivityState } from '../../../shared/hooks'
import { formatCount, formatDayLabel, formatIsoMonth, formatShortDate, formatTimestamp } from '../../format'
import { CountUp } from '../CountUp'
import { TileHead } from '../GlassTile'
import { EmptyState, Notice } from '../States'

const PLACEHOLDER_WEEKS = 53
const PLACEHOLDER_DAYS = [0, 1, 2, 3, 4, 5, 6]
const LEVELS: ActivityDay['level'][] = [0, 1, 2, 3, 4]
const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAY_VISIBLE = new Set([1, 3, 5])

function dayText(day: ActivityDay): string {
  return `${formatDayLabel(day.date)}: ${formatCount(day.count)} ${day.count === 1 ? 'contribution' : 'contributions'}`
}

function HeatSkeleton() {
  return (
    <div className="msc-heat-strip msc-heat-strip--placeholder" aria-hidden="true">
      {Array.from({ length: PLACEHOLDER_WEEKS }, (_, week) => (
        <div className="msc-heat-week" key={week}>
          {PLACEHOLDER_DAYS.map((day) => (
            <span className="msc-heat-cell msc-heat-cell--placeholder" key={day} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function ActivityRest({
  state,
  retry,
}: {
  state: ActivityState
  retry: () => void
}) {
  const ready = state.status === 'ready' ? state.data : null

  return (
    <div className="msc-activity-rest">
      <TileHead id="msc-activity-title" title="Activity" />

      {ready ? (
        <>
          <div className="msc-activity-top">
            <p className="msc-activity-total">
              <span className="msc-activity-num" aria-hidden="true">
                <CountUp value={ready.total} />
              </span>
              <span className="sr-only">{formatCount(ready.total)}</span>
              <span className="msc-activity-unit">contributions</span>
            </p>
            <p className="msc-activity-range">
              {formatShortDate(ready.from)} – {formatShortDate(ready.to)}
            </p>
          </div>

          <div className="msc-heat-strip" aria-hidden="true">
            {ready.weeks.map((week, weekIndex) => (
              <div className="msc-heat-week" key={weekIndex}>
                {week.map((day) => (
                  <span className={`msc-heat-cell msc-level-${day.level}`} key={day.date} />
                ))}
              </div>
            ))}
          </div>
        </>
      ) : state.status === 'loading' ? (
        <div className="msc-activity-loading" role="status" aria-busy="true">
          <p className="msc-activity-loading-text">Loading GitHub activity…</p>
          <HeatSkeleton />
        </div>
      ) : state.status === 'error' ? (
        <Notice message="GitHub activity is unavailable." onRetry={retry} compact />
      ) : (
        <p className="msc-empty-inline">GitHub activity is not configured.</p>
      )}
    </div>
  )
}

function ActivitySkeletonSheet() {
  return (
    <div className="msc-activity-sheet" aria-busy="true">
      <p className="sr-only" role="status">
        Loading GitHub contributions
      </p>
      <div className="msc-activity-summary" aria-hidden="true">
        <p className="msc-activity-total msc-activity-total--sheet">
          <span className="msc-activity-num">…</span>
          <span className="msc-activity-unit">contributions</span>
        </p>
        <div className="msc-activity-context">
          <p className="msc-activity-readout">Loading GitHub activity…</p>
        </div>
      </div>
      <div className="msc-cal-scroll" aria-hidden="true">
        <div className="msc-cal-skeleton">
          {Array.from({ length: PLACEHOLDER_WEEKS }, (_, week) => (
            <div className="msc-cal-skeleton-week" key={week}>
              {PLACEHOLDER_DAYS.map((day) => (
                <span className="msc-cal-cell msc-cal-cell--placeholder" key={day} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ActivityReadySheet({
  data,
  username,
}: {
  data: ActivitySnapshot
  username: string
}) {
  const hintId = useId()
  const weeks = data.weeks
  const days = useMemo(() => weeks.flat(), [weeks])
  const byDate = useMemo(() => new Map(days.map((day, index) => [day.date, index])), [days])
  const cellRefs = useRef(new Map<string, HTMLButtonElement>())
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<ActivityDay | null>(null)
  const [focusedDate, setFocusedDate] = useState<string | null>(null)

  useEffect(() => {
    setHovered(null)
    setFocusedDate(null)
  }, [data])

  const lastDay = days.length > 0 ? days[days.length - 1] : null
  const focusedDay =
    focusedDate && byDate.has(focusedDate) ? days[byDate.get(focusedDate) as number] : null
  const readoutDay = hovered ?? focusedDay
  const tabbableDate = focusedDate && byDate.has(focusedDate) ? focusedDate : lastDay?.date ?? null

  const months = useMemo(() => {
    let lastMonth = ''
    return weeks.map((week, weekIndex) => {
      const first = week[0]
      const monthKey = first ? first.date.slice(0, 7) : ''
      let label = ''
      if (monthKey && monthKey !== lastMonth) {
        label = formatIsoMonth(first.date)
        lastMonth = monthKey
      }
      return { key: `month-${weekIndex}`, label }
    })
  }, [weeks])

  const fromLabel = formatShortDate(data.from)
  const toLabel = formatShortDate(data.to)
  const updatedLabel = formatTimestamp(data.generatedAt)
  const readoutText = readoutDay ? dayText(readoutDay) : 'Select a day to read its count.'

  function findPosition(date: string | null): { week: number; day: number } | null {
    if (!date) return null
    for (let weekIndex = 0; weekIndex < weeks.length; weekIndex += 1) {
      const dayIndex = weeks[weekIndex].findIndex((day) => day.date === date)
      if (dayIndex >= 0) return { week: weekIndex, day: dayIndex }
    }
    return null
  }

  function revealCell(cell: HTMLButtonElement) {
    const scroller = scrollerRef.current
    if (!scroller) return
    const view = scroller.getBoundingClientRect()
    const rect = cell.getBoundingClientRect()
    const margin = 12
    if (rect.left < view.left + margin) {
      scroller.scrollLeft -= view.left + margin - rect.left
    } else if (rect.right > view.right - margin) {
      scroller.scrollLeft += rect.right - view.right + margin
    }
  }

  function focusDay(day: ActivityDay) {
    setFocusedDate(day.date)
    setHovered(null)
    const cell = cellRefs.current.get(day.date)
    if (!cell) return
    cell.focus({ preventScroll: true })
    revealCell(cell)
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (days.length === 0 || weeks.length === 0) return
    const fallback = lastDay ? findPosition(lastDay.date) : null
    const pos = findPosition(focusedDate) ?? fallback
    if (!pos) return

    let next: { week: number; day: number } | null = null
    switch (event.key) {
      case 'ArrowLeft':
        next = { week: Math.max(0, pos.week - 1), day: pos.day }
        break
      case 'ArrowRight':
        next = { week: Math.min(weeks.length - 1, pos.week + 1), day: pos.day }
        break
      case 'ArrowUp':
        next = { week: pos.week, day: Math.max(0, pos.day - 1) }
        break
      case 'ArrowDown':
        next = {
          week: pos.week,
          day: Math.min(weeks[pos.week].length - 1, pos.day + 1),
        }
        break
      case 'Home':
        next = { week: 0, day: 0 }
        break
      case 'End': {
        const lastWeek = weeks.length - 1
        next = { week: lastWeek, day: Math.max(0, weeks[lastWeek].length - 1) }
        break
      }
      default:
        return
    }

    if (!next) return
    const targetWeek = weeks[next.week]
    if (!targetWeek || targetWeek.length === 0) return
    const targetDay = targetWeek[Math.min(next.day, targetWeek.length - 1)]
    if (!targetDay) return
    event.preventDefault()
    focusDay(targetDay)
  }

  function handleMouseOver(event: ReactMouseEvent<HTMLDivElement>) {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')
    if (!target) return
    const index = byDate.get(target.dataset.date ?? '')
    if (index === undefined) return
    const day = days[index]
    if (hovered?.date !== day.date) setHovered(day)
  }

  function handleBlur(event: ReactFocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget instanceof Node ? event.relatedTarget : null
    if (!event.currentTarget.contains(next)) setFocusedDate(null)
  }

  const sourceLine = `GitHub${username ? ` @${username}` : ''}${updatedLabel ? ` · Updated ${updatedLabel}` : ''}`

  return (
    <div className="msc-activity-sheet">
      <div className="msc-activity-summary">
        <p className="msc-activity-total msc-activity-total--sheet">
          <span className="msc-activity-num" aria-hidden="true">
            <CountUp value={data.total} duration={1100} delay={160} />
          </span>
          <span className="sr-only">{formatCount(data.total)}</span>
          <span className="msc-activity-unit">contributions</span>
        </p>
        <div className="msc-activity-context">
          <p className="msc-activity-date-range">
            {fromLabel} – {toLabel}
          </p>
          <p className="msc-activity-readout" role="status" aria-live="polite" aria-atomic="true">
            {readoutText}
          </p>
        </div>
      </div>

      <p id={hintId} className="sr-only">
        Use the arrow keys to move between days. Left and right move by week; up and down move by day.
        Home and End jump to the first and last day.
      </p>

      <div className="msc-cal-scroll" ref={scrollerRef}>
        <div className="msc-cal">
          <div className="msc-cal-corner" aria-hidden="true" />
          <div
            className="msc-cal-months"
            aria-hidden="true"
            style={{ gridTemplateColumns: `repeat(${Math.max(weeks.length, 1)}, minmax(0, 1fr))` }}
          >
            {months.map((month) => (
              <span className="msc-cal-month" key={month.key}>
                {month.label}
              </span>
            ))}
          </div>
          <div className="msc-cal-weekdays" aria-hidden="true">
            {WEEKDAY_LABELS.map((label) => (
              <span className="msc-cal-weekday" key={label}>
                {WEEKDAY_VISIBLE.has(WEEKDAY_LABELS.indexOf(label)) ? label : ''}
              </span>
            ))}
          </div>
          <div
            className="msc-cal-grid"
            role="group"
            aria-label={`Contribution calendar from ${fromLabel} to ${toLabel}, ${formatCount(data.total)} total`}
            aria-describedby={hintId}
            style={{ gridTemplateColumns: `repeat(${Math.max(weeks.length, 1)}, minmax(0, 1fr))` }}
            onKeyDown={handleKeyDown}
            onMouseOver={handleMouseOver}
            onMouseLeave={() => setHovered(null)}
            onBlur={handleBlur}
          >
            {weeks.map((week, weekIndex) =>
              week.map((day, dayIndex) => (
                <button
                  key={day.date}
                  ref={(node) => {
                    if (node) cellRefs.current.set(day.date, node)
                    else cellRefs.current.delete(day.date)
                  }}
                  type="button"
                  className={`msc-cal-cell msc-level-${day.level}${readoutDay?.date === day.date ? ' msc-is-active' : ''}`}
                  style={{ gridColumn: weekIndex + 1, gridRow: dayIndex + 1 }}
                  data-date={day.date}
                  tabIndex={day.date === tabbableDate ? 0 : -1}
                  aria-label={dayText(day)}
                  onFocus={() => {
                    setFocusedDate(day.date)
                    setHovered(null)
                  }}
                />
              )),
            )}
          </div>
        </div>
      </div>

      <div className="msc-activity-foot">
        <span>{sourceLine}</span>
        <span className="msc-legend" aria-hidden="true">
          <span>Less</span>
          {LEVELS.map((level) => (
            <span className={`msc-legend-cell msc-level-${level}`} key={level} />
          ))}
          <span>More</span>
        </span>
      </div>
    </div>
  )
}

interface ActivitySheetProps {
  state: ActivityState
  retry: () => void
  username: string
}

export function ActivitySheet({ state, retry, username }: ActivitySheetProps) {
  if (state.status === 'ready') {
    return <ActivityReadySheet data={state.data} username={username} />
  }

  if (state.status === 'loading') {
    return <ActivitySkeletonSheet />
  }

  if (state.status === 'error') {
    return (
      <div className="msc-sheet-state">
        <Notice message="GitHub activity is unavailable." onRetry={retry} />
      </div>
    )
  }

  return (
    <div className="msc-sheet-state">
      <EmptyState message="No GitHub username is set for activity." />
    </div>
  )
}
