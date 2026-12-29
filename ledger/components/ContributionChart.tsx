import { useState, type MouseEvent } from 'react'
import type { ActivityDay, ActivityState } from '../../shared/hooks'
import { Notice } from './Notice'

interface ContributionChartProps {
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

function formatGenerated(value: string): string {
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

function PlaceholderChart() {
  return (
    <div className="ldg-chart ldg-chart--placeholder">
      {Array.from({ length: PLACEHOLDER_WEEKS }, (_, week) => (
        <div className="ldg-chart-week" key={week}>
          {Array.from({ length: 7 }, (_, day) => (
            <span className="ldg-cell ldg-cell--placeholder" key={day} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function ContributionChart({ state, retry }: ContributionChartProps) {
  const [hovered, setHovered] = useState<Pick<ActivityDay, 'date' | 'count'> | null>(null)

  if (state.status === 'error') {
    return <Notice message="GitHub activity is unavailable." onRetry={retry} />
  }

  const ready = state.status === 'ready' ? state.data : null
  const totalLabel = ready ? countFormatter.format(ready.total) : state.status === 'loading' ? '…' : '—'
  const fromLabel = ready ? formatIsoDay(ready.from, { day: '2-digit', month: 'short', year: 'numeric' }) : ''
  const toLabel = ready ? formatIsoDay(ready.to, { day: '2-digit', month: 'short', year: 'numeric' }) : ''
  const updatedLabel = ready ? formatGenerated(ready.generatedAt) : ''

  let readout = '—'
  if (ready) {
    readout = hovered
      ? `${formatIsoDay(hovered.date, { day: '2-digit', month: 'short', year: 'numeric' })} · ${countFormatter.format(
          hovered.count,
        )} ${hovered.count === 1 ? 'contribution' : 'contributions'}`
      : `${fromLabel} — ${toLabel}`
  } else if (state.status === 'loading') {
    readout = 'Loading'
  }

  function handlePointer(event: MouseEvent<HTMLDivElement>) {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')
    if (!target) return
    const date = target.dataset.date ?? ''
    const count = Number(target.dataset.count ?? 0)
    if (!hovered || hovered.date !== date) setHovered({ date, count })
  }

  return (
    <div className="ldg-activity">
      <div className="ldg-activity-head">
        <p className="ldg-activity-total">
          <span className="ldg-activity-num">{totalLabel}</span>
          <span>contributions</span>
        </p>
        <p className="ldg-activity-readout" aria-hidden="true">
          {readout}
        </p>
      </div>

      <div className="ldg-chart-scroll">
        {ready ? (
          <div
            className="ldg-chart"
            role="img"
            aria-label={`GitHub contributions from ${fromLabel} to ${toLabel}: ${countFormatter.format(ready.total)} total.`}
            onMouseOver={handlePointer}
            onMouseLeave={() => setHovered(null)}
          >
            {ready.weeks.map((week, weekIndex) => (
              <div className="ldg-chart-week" key={weekIndex}>
                {week.map((day) => (
                  <span
                    key={day.date}
                    className={`ldg-cell ldg-cell--level-${day.level}`}
                    data-date={day.date}
                    data-count={day.count}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div aria-hidden="true" aria-busy={state.status === 'loading'}>
            <PlaceholderChart />
          </div>
        )}
      </div>

      <div className="ldg-activity-foot">
        <span>
          GitHub{updatedLabel ? ` · updated ${updatedLabel}` : ''}
        </span>
        {ready ? (
          <span className="ldg-legend" aria-hidden="true">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} className={`ldg-legend-cell ldg-cell--level-${level}`} />
            ))}
            <span>More</span>
          </span>
        ) : null}
      </div>
    </div>
  )
}
