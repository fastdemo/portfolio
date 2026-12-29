import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from 'react'
import type { ActivityDay, ActivityState } from '../../shared/hooks'
import { countFormatter, formatGenerated, formatIsoDay, formatIsoLong } from '../format'
import { Notice } from './Notice'
import { Reveal } from './Reveal'
import { SpreadHead } from './SpreadHead'

interface ActivitySpreadProps {
  state: ActivityState
  retry: () => void
}

interface Cursor {
  week: number
  day: number
}

const PLACEHOLDER_WEEKS = 53
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', '']

function PlaceholderChart({ busy }: { busy: boolean }) {
  return (
    <div className="fl-chart-placeholder" aria-hidden="true" aria-busy={busy || undefined}>
      <div className="fl-chart-months-row">
        <span />
        <div />
      </div>
      <div className="fl-chart-body">
        <div className="fl-chart-days" />
        <div className="fl-chart fl-chart--placeholder">
          {Array.from({ length: PLACEHOLDER_WEEKS }, (_, week) => (
            <div className="fl-chart-week" key={week}>
              {Array.from({ length: 7 }, (_, day) => (
                <span className="fl-cell fl-cell--placeholder" key={day} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ActivitySpread({ state, retry }: ActivitySpreadProps) {
  const ready = state.status === 'ready' ? state.data : null
  const weeks = ready?.weeks ?? []
  const [cursor, setCursor] = useState<Cursor | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  const safeCursor = useMemo(() => {
    if (!cursor) return null
    const week = weeks[cursor.week]
    if (!week || cursor.day < 0 || cursor.day >= week.length) return null
    return cursor
  }, [cursor, weeks])

  const monthLabels = useMemo(() => {
    if (!ready) return []
    const labels: { column: number; text: string }[] = []
    let previousMonth = -1
    ready.weeks.forEach((week, column) => {
      const first = week[0]
      if (!first) return
      const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(first.date)
      const month = match ? Number(match[2]) : -1
      if (month >= 1 && month <= 12 && month !== previousMonth) {
        labels.push({ column, text: MONTH_NAMES[month - 1] })
        previousMonth = month
      }
    })
    return labels.filter((label) => label.column < ready.weeks.length - 1)
  }, [ready])

  const totalLabel = ready ? countFormatter.format(ready.total) : state.status === 'loading' ? '…' : '—'
  const fromLabel = ready ? formatIsoLong(ready.from) : ''
  const toLabel = ready ? formatIsoLong(ready.to) : ''
  const updatedLabel = ready ? formatGenerated(ready.generatedAt) : ''
  const cursorDay: ActivityDay | null =
    ready && safeCursor ? (ready.weeks[safeCursor.week]?.[safeCursor.day] ?? null) : null

  let readout = 'Not configured'
  if (cursorDay) {
    readout = `${formatIsoDay(cursorDay.date, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })} — ${countFormatter.format(cursorDay.count)} ${cursorDay.count === 1 ? 'contribution' : 'contributions'}`
  } else if (ready) {
    readout = `${fromLabel} — ${toLabel}`
  } else if (state.status === 'loading') {
    readout = 'Loading activity'
  } else if (state.status === 'error') {
    readout = 'Activity unavailable'
  }

  function handlePointer(event: ReactMouseEvent<HTMLDivElement>) {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-week]')
    if (!target) return
    const week = Number(target.dataset.week)
    const day = Number(target.dataset.day)
    if (!Number.isFinite(week) || !Number.isFinite(day)) return
    setCursor((previous) =>
      previous && previous.week === week && previous.day === day ? previous : { week, day },
    )
  }

  function handleLeave() {
    if (document.activeElement !== gridRef.current) setCursor(null)
  }

  function handleFocus() {
    if (!ready || safeCursor || weeks.length === 0) return
    const lastWeek = weeks.length - 1
    setCursor({ week: lastWeek, day: Math.max(0, (weeks[lastWeek]?.length ?? 1) - 1) })
  }

  function handleBlur() {
    setCursor(null)
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!ready || weeks.length === 0) return
    const lastWeek = weeks.length - 1
    const current = safeCursor ?? { week: lastWeek, day: Math.max(0, (weeks[lastWeek]?.length ?? 1) - 1) }
    let next: Cursor = { ...current }
    let handled = true
    switch (event.key) {
      case 'ArrowLeft':
        next.week = Math.max(0, current.week - 1)
        break
      case 'ArrowRight':
        next.week = Math.min(lastWeek, current.week + 1)
        break
      case 'ArrowUp':
        next.day = Math.max(0, current.day - 1)
        break
      case 'ArrowDown':
        next.day = Math.min(Math.max(0, (weeks[current.week]?.length ?? 1) - 1), current.day + 1)
        break
      case 'Home':
        next = { week: 0, day: 0 }
        break
      case 'End':
        next = { week: lastWeek, day: Math.max(0, (weeks[lastWeek]?.length ?? 1) - 1) }
        break
      default:
        handled = false
    }
    if (!handled) return
    event.preventDefault()
    next.day = Math.min(next.day, Math.max(0, (weeks[next.week]?.length ?? 1) - 1))
    setCursor(next)
  }

  const summaryLabel = ready
    ? `GitHub contributions from ${fromLabel} to ${toLabel}: ${countFormatter.format(ready.total)} total.`
    : 'GitHub contributions'

  return (
    <section id="fl-activity" className="fl-spread fl-spread--ink fl-activity" aria-labelledby="fl-activity-title" tabIndex={-1}>
      <Reveal>
        <SpreadHead
          number="02"
          title="Activity"
          titleId="fl-activity-title"
          kicker="GitHub contributions"
          aside={ready ? `${countFormatter.format(ready.total)} total` : undefined}
        />
      </Reveal>

      <div className="fl-activity-body">
        <Reveal className="fl-activity-summary" delay={0.05}>
          <p className="fl-activity-total">
            <span className="fl-activity-num">{totalLabel}</span>
            <span className="fl-activity-unit">{ready?.total === 1 ? 'Contribution' : 'Contributions'}</span>
          </p>
          <p className="fl-activity-readout" id="fl-activity-readout" aria-live="polite" aria-atomic="true">
            {readout}
          </p>
        </Reveal>

        {state.status === 'error' ? (
          <Reveal delay={0.08}>
            <Notice message="GitHub activity is unavailable." onRetry={retry} />
          </Reveal>
        ) : (
          <Reveal delay={0.08}>
            <div className="fl-chart-scroll">
              <div className="fl-chart-inner">
                {ready ? (
                  <>
                    <div className="fl-chart-months-row" aria-hidden="true">
                      <span />
                      <div
                        className="fl-chart-months"
                        style={{ gridTemplateColumns: `repeat(${ready.weeks.length}, minmax(0, 1fr))` }}
                      >
                        {monthLabels.map((label) => (
                          <span
                            key={`${label.column}-${label.text}`}
                            style={{ gridColumnStart: label.column + 1 }}
                          >
                            {label.text}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="fl-chart-body">
                      <div className="fl-chart-days" aria-hidden="true">
                        {DAY_LABELS.map((label, index) => (
                          <span key={index}>{label}</span>
                        ))}
                      </div>
                      <div
                        ref={gridRef}
                        className="fl-chart"
                        role="group"
                        aria-roledescription="contribution calendar"
                        aria-label={summaryLabel}
                        aria-describedby="fl-activity-hint fl-activity-readout"
                        tabIndex={0}
                        onKeyDown={handleKeyDown}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        onMouseOver={handlePointer}
                        onMouseLeave={handleLeave}
                      >
                        {ready.weeks.map((week, weekIndex) => (
                          <div className="fl-chart-week" key={weekIndex}>
                            {week.map((day, dayIndex) => {
                              const isCursor = safeCursor?.week === weekIndex && safeCursor?.day === dayIndex
                              return (
                                <span
                                  key={day.date}
                                  className={`fl-cell fl-cell--level-${day.level}${isCursor ? ' fl-is-cursor' : ''}`}
                                  data-week={weekIndex}
                                  data-day={dayIndex}
                                />
                              )
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <PlaceholderChart busy={state.status === 'loading'} />
                )}
              </div>
            </div>
            <p id="fl-activity-hint" className="sr-only">
              Interactive contribution calendar. Use the left and right arrow keys to move between weeks, the up and
              down arrow keys to move between days, and Home or End to jump to the range edges.
            </p>
          </Reveal>
        )}

        <Reveal className="fl-activity-foot" delay={0.1}>
          <span className="fl-label">GitHub{updatedLabel ? ` · Updated ${updatedLabel}` : ''}</span>
          {ready ? (
            <span className="fl-legend" aria-hidden="true">
              <span className="fl-label">Less</span>
              {[0, 1, 2, 3, 4].map((level) => (
                <span key={level} className={`fl-legend-cell fl-cell--level-${level}`} />
              ))}
              <span className="fl-label">More</span>
            </span>
          ) : null}
        </Reveal>
      </div>
    </section>
  )
}
