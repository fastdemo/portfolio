interface LocalClockProps {
  time: string | null
}

const HOUR_TICKS = Array.from({ length: 24 }, (_, tick) => tick)
const LABELS = [0, 6, 12, 18]

function polar(radius: number, tick: number): { x: number; y: number } {
  const angle = (tick / 24) * Math.PI * 2
  return { x: 60 + Math.sin(angle) * radius, y: 60 - Math.cos(angle) * radius }
}

export function LocalClock({ time }: LocalClockProps) {
  const match = time ? /^(\d{1,2}):(\d{2})$/.exec(time) : null
  const hours = match ? Number(match[1]) : 0
  const minutes = match ? Number(match[2]) : 0
  const angle = (((hours % 24) + minutes / 60) / 24) * 360

  return (
    <svg className="dl-clock" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" className="dl-clock-ring" />
      <circle cx="60" cy="60" r="40" className="dl-clock-ring-soft" />
      {HOUR_TICKS.map((tick) => {
        const major = tick % 6 === 0
        const outer = polar(51, tick)
        const inner = polar(major ? 42 : 46.5, tick)
        return (
          <line
            key={tick}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            className={major ? 'dl-clock-tick is-major' : 'dl-clock-tick'}
          />
        )
      })}
      {LABELS.map((tick) => {
        const point = polar(31, tick)
        return (
          <text key={tick} x={point.x} y={point.y} textAnchor="middle" dominantBaseline="central" className="dl-clock-label">
            {String(tick).padStart(2, '0')}
          </text>
        )
      })}
      {match ? (
        <g transform={`rotate(${angle} 60 60)`}>
          <line x1="60" y1="60" x2="60" y2="24" className="dl-clock-hand" />
        </g>
      ) : null}
      <circle cx="60" cy="60" r="5" className="dl-clock-cap" />
      <circle cx="60" cy="60" r="1.8" className="dl-clock-pivot" />
    </svg>
  )
}
