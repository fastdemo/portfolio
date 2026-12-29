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
import type { ActivityDay, ActivityState } from '../../shared/hooks'
import { formatCount, formatDayLabel, formatShortDate, formatTimestamp } from '../lib/format'
import { EmptyState } from './EmptyState'
import { Notice } from './Notice'

interface ActivityViewProps {
  state: ActivityState
  retry: () => void
  username: string
}

const PLACEHOLDER_WEEKS = Array.from({ length: 53 }, (_, index) => index)
const PLACEHOLDER_DAYS = [0, 1, 2, 3, 4, 5, 6]
const LEVELS: ActivityDay['level'][] = [0, 1, 2, 3, 4]

function dayText(day: ActivityDay): string {
  return `${formatDayLabel(day.date)}: ${formatCount(day.count)} ${day.count === 1 ? 'contribution' : 'contributions'}`
}

export function ActivityView({ state, retry, username }: ActivityViewProps) {
  const hintId = useId()
  const [hovered, setHovered] = useState<ActivityDay | null>(null)
  const [focusedDate, setFocusedDate] = useState<string | null>(null)
  const cellRefs = useRef(new Map<string, HTMLButtonElement>())
  const scrollerRef = useRef<HTMLDivElement>(null)

  const days = useMemo(() => (state.status === 'ready' ? state.data.weeks.flat() : []), [state])
  const byDate = useMemo(() => new Map(days.map((day, index) => [day.date, index])), [days])

  useEffect(() => {
    setHovered(null)
    setFocusedDate(null)
    if (state.status !== 'ready') return
    const scroller = scrollerRef.current
    if (scroller) scroller.scrollLeft = scroller.scrollWidth
  }, [state])

  if (state.status === 'error') {
    return <Notice message="GitHub activity is unavailable." onRetry={retry} />
  }

  if (state.status === 'unconfigured') {
    return <EmptyState label="GitHub activity" message="No GitHub username is set." />
  }

  const ready = state.status === 'ready' ? state.data : null
  const lastDay = days.length ? days[days.length - 1] : null
  const tabbableDate = ready ? (focusedDate && byDate.has(focusedDate) ? focusedDate : lastDay?.date ?? null) : null
  const focusedDay =
    ready && focusedDate && byDate.has(focusedDate) ? days[byDate.get(focusedDate) as number] : null
  const readoutDay = hovered ?? focusedDay

  const totalLabel = ready ? formatCount(ready.total) : '…'
  const fromLabel = ready ? formatShortDate(ready.from) : ''
  const toLabel = ready ? formatShortDate(ready.to) : ''
  const updatedLabel = ready ? formatTimestamp(ready.generatedAt) : ''

  let readoutText = 'Loading contributions…'
  if (ready) {
    readoutText = readoutDay ? dayText(readoutDay) : `${fromLabel} — ${toLabel}`
  }

  let statusText = ''
  if (ready && focusedDay && !hovered) statusText = dayText(focusedDay)
  else if (state.status === 'loading') statusText = 'Loading GitHub contributions'

  function revealCell(cell: HTMLButtonElement) {
    const scroller = scrollerRef.current
    if (!scroller) return
    const view = scroller.getBoundingClientRect()
    const rect = cell.getBoundingClientRect()
    const margin = 10
    if (rect.left < view.left + margin) scroller.scrollLeft -= view.left + margin - rect.left
    else if (rect.right > view.right - margin) scroller.scrollLeft += rect.right - view.right + margin
  }

  function handleVectorKey(target: ActivityDay) {
    setFocusedDate(target.date)
    const cell = cellRefs.current.get(target.date)
    if (!cell) return
    cell.focus()
    revealCell(cell)
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (days.length === 0) return
    const currentDate = focusedDate && byDate.has(focusedDate) ? focusedDate : lastDay?.date
    if (!currentDate) return
    const currentIndex = byDate.get(currentDate)
    if (currentIndex === undefined) return

    let nextIndex = currentIndex
    switch (event.key) {
      case 'ArrowLeft':
        nextIndex = Math.max(0, currentIndex - 1)
        break
      case 'ArrowRight':
        nextIndex = Math.min(days.length - 1, currentIndex + 1)
        break
      case 'ArrowUp':
        nextIndex = Math.max(0, currentIndex - 7)
        break
      case 'ArrowDown':
        nextIndex = Math.min(days.length - 1, currentIndex + 7)
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = days.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    handleVectorKey(days[nextIndex])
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

  const sourceLine = ready
    ? `GitHub${username ? ` @${username}` : ''}${updatedLabel ? ` · Updated ${updatedLabel}` : ''}`
    : state.status === 'loading'
      ? 'GitHub · Loading'
      : 'GitHub'

  return (
    <div className="lns-activity">
      <div className="lns-activity-head">
        <p className="lns-activity-total">
          <span className="lns-activity-num">{totalLabel}</span>
          <span className="lns-activity-unit">contributions</span>
        </p>
        <p className="lns-activity-readout" aria-hidden="true">
          {readoutText}
        </p>
      </div>

      {ready ? (
        <>
          <p id={hintId} className="sr-only">
            Use the arrow keys to move between days. Home and End jump to the first and last day.
          </p>
          <div className="lns-chart-scroll" ref={scrollerRef}>
            <div
              className="lns-chart"
              role="group"
              aria-label={`Contribution calendar from ${fromLabel} to ${toLabel}, ${formatCount(ready.total)} total`}
              aria-describedby={hintId}
              onMouseOver={handleMouseOver}
              onMouseLeave={() => setHovered(null)}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
            >
              {ready.weeks.map((week, weekIndex) => (
                <div className="lns-week" key={weekIndex}>
                  {week.map((day) => (
                    <button
                      key={day.date}
                      ref={(node) => {
                        if (node) cellRefs.current.set(day.date, node)
                        else cellRefs.current.delete(day.date)
                      }}
                      type="button"
                      className={`lns-cell lns-cell--level-${day.level}`}
                      data-date={day.date}
                      tabIndex={day.date === tabbableDate ? 0 : -1}
                      aria-label={dayText(day)}
                      onFocus={() => setFocusedDate(day.date)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="lns-chart-scroll" aria-hidden="true" aria-busy="true">
          <div className="lns-chart lns-chart--placeholder">
            {PLACEHOLDER_WEEKS.map((week) => (
              <div className="lns-week" key={week}>
                {PLACEHOLDER_DAYS.map((day) => (
                  <span className="lns-cell lns-cell--placeholder" key={day} />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="lns-activity-foot">
        <span>{sourceLine}</span>
        {ready ? (
          <span className="lns-legend" aria-hidden="true">
            <span>Less</span>
            {LEVELS.map((level) => (
              <span key={level} className={`lns-legend-cell lns-cell--level-${level}`} />
            ))}
            <span>More</span>
          </span>
        ) : null}
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {statusText}
      </span>
    </div>
  )
}
