import { useEffect, useMemo, useState, type KeyboardEvent, type MouseEvent } from 'react'
import type { ActivityDay, ActivityState } from '../../shared/hooks'
import { formatCount, formatGenerated, formatIsoDay } from '../format'
import type { TileId } from '../types'
import { EmptyFrame, Kicker, Notice, Tile, TileHead } from './Tile'

interface ActivityTileProps {
  state: ActivityState
  retry: () => void
  focused: boolean
  onToggleFocus: (id: TileId) => void
}

const PLACEHOLDER_WEEKS = 53
const DAY_FORMAT: Intl.DateTimeFormatOptions = { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }

function PlaceholderChart() {
  return (
    <div className="brd-chart brd-chart--placeholder">
      {Array.from({ length: PLACEHOLDER_WEEKS }, (_, week) => (
        <div className="brd-chart-week" key={week}>
          {Array.from({ length: 7 }, (_, day) => (
            <span className="brd-cell brd-cell--placeholder" key={day} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function ActivityTile({ state, retry, focused, onToggleFocus }: ActivityTileProps) {
  const [activeDate, setActiveDate] = useState<string | null>(null)
  const [hoverDate, setHoverDate] = useState<string | null>(null)

  const ready = state.status === 'ready' ? state.data : null

  useEffect(() => {
    if (state.status !== 'ready') {
      setActiveDate(null)
      setHoverDate(null)
    }
  }, [state.status])

  const dayMap = useMemo(() => {
    const map = new Map<string, ActivityDay>()
    if (ready) {
      for (const week of ready.weeks) {
        for (const day of week) map.set(day.date, day)
      }
    }
    return map
  }, [ready])

  const head = (
    <TileHead
      id="activity"
      kicker={<Kicker label="GitHub contributions" />}
      title="Activity"
      titleId="brd-activity-title"
      focused={focused}
      onToggleFocus={onToggleFocus}
    />
  )

  if (state.status === 'error') {
    return (
      <Tile id="activity" focused={focused} labelledBy="brd-activity-title">
        {head}
        <Notice message="GitHub activity is unavailable." onRetry={retry} />
      </Tile>
    )
  }

  if (state.status === 'unconfigured') {
    return (
      <Tile id="activity" focused={focused} labelledBy="brd-activity-title">
        {head}
        <EmptyFrame left="GitHub" right="Activity" caption="Not configured" />
      </Tile>
    )
  }

  const totalLabel = ready ? formatCount(ready.total) : '…'
  const fromLabel = ready ? formatIsoDay(ready.from, { day: '2-digit', month: 'short', year: 'numeric' }) : ''
  const toLabel = ready ? formatIsoDay(ready.to, { day: '2-digit', month: 'short', year: 'numeric' }) : ''
  const updatedLabel = ready ? formatGenerated(ready.generatedAt) : ''

  const activeDay = activeDate ? dayMap.get(activeDate) : undefined
  const hoverDay = hoverDate ? dayMap.get(hoverDate) : undefined
  const readoutDay = hoverDay ?? activeDay

  const readout = readoutDay
    ? `${formatIsoDay(readoutDay.date, DAY_FORMAT)} · ${formatCount(readoutDay.count)} ${
        readoutDay.count === 1 ? 'contribution' : 'contributions'
      }`
    : ''

  function findPosition(weeks: ActivityDay[][], date: string | null): { w: number; d: number } | null {
    if (!date) return null
    for (let w = 0; w < weeks.length; w += 1) {
      const d = weeks[w].findIndex((day) => day.date === date)
      if (d >= 0) return { w, d }
    }
    return null
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!ready || ready.weeks.length === 0) return
    const weeks = ready.weeks
    const lastWeek = weeks.length - 1
    const fallback = { w: lastWeek, d: Math.max(0, weeks[lastWeek].length - 1) }
    const pos = findPosition(weeks, activeDate) ?? fallback
    let next: { w: number; d: number } | null = null

    switch (event.key) {
      case 'ArrowLeft':
        next = { w: Math.max(0, pos.w - 1), d: pos.d }
        break
      case 'ArrowRight':
        next = { w: Math.min(lastWeek, pos.w + 1), d: pos.d }
        break
      case 'ArrowUp':
        next = { w: pos.w, d: Math.max(0, pos.d - 1) }
        break
      case 'ArrowDown':
        next = { w: pos.w, d: Math.min(weeks[pos.w].length - 1, pos.d + 1) }
        break
      case 'Home':
        next = { w: 0, d: 0 }
        break
      case 'End':
        next = fallback
        break
      default:
        return
    }

    const targetWeek = weeks[next.w]
    if (!targetWeek || targetWeek.length === 0) return
    const day = targetWeek[Math.min(next.d, targetWeek.length - 1)]
    if (!day) return
    event.preventDefault()
    setHoverDate(null)
    setActiveDate(day.date)
  }

  function handleFocus() {
    if (!ready || ready.weeks.length === 0) return
    if (activeDate && dayMap.has(activeDate)) return
    const lastWeek = ready.weeks[ready.weeks.length - 1]
    const lastDay = lastWeek[lastWeek.length - 1]
    if (lastDay) setActiveDate(lastDay.date)
  }

  function handleBlur() {
    setActiveDate(null)
    setHoverDate(null)
  }

  function handlePointer(event: MouseEvent<HTMLDivElement>) {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')
    if (!target) return
    const date = target.dataset.date ?? ''
    if (!date) return
    setHoverDate((previous) => (previous === date ? previous : date))
  }

  const chartLabel = ready
    ? `GitHub contributions from ${fromLabel} to ${toLabel}: ${formatCount(ready.total)} total.`
    : ''

  return (
    <Tile id="activity" focused={focused} labelledBy="brd-activity-title">
      {head}

      <div className="brd-activity">
        <div className="brd-activity-stats">
          <div className="brd-activity-summary">
            <p className="brd-activity-total">
              <span className="brd-activity-num">{totalLabel}</span>
              <span className="brd-activity-unit">contributions</span>
            </p>
            <p className="brd-activity-range">
              {ready ? `${fromLabel} — ${toLabel}` : state.status === 'loading' ? 'Loading' : '—'}
            </p>
          </div>
          <p className="brd-activity-readout" aria-live="polite" aria-atomic="true">
            {readout}
          </p>
        </div>

        <div className="brd-chart-scroll">
          {ready ? (
            <div
              className="brd-chart"
              tabIndex={0}
              role="group"
              aria-roledescription="contribution calendar"
              aria-label={chartLabel}
              aria-describedby="brd-chart-help"
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onMouseOver={handlePointer}
              onMouseLeave={() => setHoverDate(null)}
            >
              {ready.weeks.map((week, weekIndex) => (
                <div className="brd-chart-week" key={weekIndex}>
                  {week.map((day) => (
                    <span
                      key={day.date}
                      className={`brd-cell brd-cell--level-${day.level}${
                        activeDay && activeDay.date === day.date ? ' is-active' : ''
                      }`}
                      data-date={day.date}
                      data-count={day.count}
                    />
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div aria-hidden="true" aria-busy="true">
              <PlaceholderChart />
            </div>
          )}
        </div>

        <div className="brd-activity-foot">
          <span>GitHub{updatedLabel ? ` · updated ${updatedLabel}` : ''}</span>
          {ready ? (
            <span className="brd-legend" aria-hidden="true">
              <span>Less</span>
              {[0, 1, 2, 3, 4].map((level) => (
                <span key={level} className={`brd-legend-cell brd-cell--level-${level}`} />
              ))}
              <span>More</span>
            </span>
          ) : null}
        </div>

        <p className="sr-only" id="brd-chart-help">
          Use the arrow keys to read daily contributions. Left and right move by week; up and down move by day.
          Home and End jump to the first and last day.
        </p>
      </div>
    </Tile>
  )
}
