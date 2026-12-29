import type { ProfileContent } from '../../shared/content'
import { tidy } from '../../shared/data'
import type { LocalTime, WeatherState } from '../../shared/hooks'
import { RefreshIcon } from '../../shared/icons'
import { LocalClock } from './LocalClock'

interface BasedPanelProps {
  location: ProfileContent['location']
  localTime: LocalTime | null
  weather: WeatherState
  onRetryWeather: () => void
}

function WeatherReadout({ weather, onRetry }: { weather: WeatherState; onRetry: () => void }) {
  if (weather.status === 'ready') {
    return (
      <div className="dl-based-readout">
        <p className="dl-big dl-nums">{weather.data.temperature}°</p>
        <p className="dl-sub">{weather.data.label}</p>
      </div>
    )
  }

  if (weather.status === 'loading') {
    return (
      <div className="dl-based-readout" aria-busy="true">
        <span className="dl-skeleton dl-value-skeleton" aria-hidden="true" />
        <p className="dl-sub" role="status">
          Loading weather
        </p>
      </div>
    )
  }

  if (weather.status === 'error') {
    return (
      <div className="dl-based-readout" role="status">
        <p className="dl-big" aria-hidden="true">
          —
        </p>
        <p className="dl-sub">Weather unavailable</p>
        <button type="button" className="dl-retry" onClick={onRetry} aria-label="Retry weather">
          <RefreshIcon />
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="dl-based-readout">
      <p className="dl-big" aria-hidden="true">
        —
      </p>
      <p className="dl-sub">Not configured</p>
    </div>
  )
}

export function BasedPanel({ location, localTime, weather, onRetryWeather }: BasedPanelProps) {
  const locality = [tidy(location.city), tidy(location.country)].filter(Boolean).join(', ')
  const timezone = tidy(location.timezone)

  return (
    <div className="dl-based">
      <div className="dl-based-place">
        <p className="dl-overline">Location</p>
        <p className="dl-based-city">{locality || '—'}</p>
      </div>

      <dl className="dl-based-grid">
        <div className="dl-based-cell">
          <dt className="dl-overline">Local time</dt>
          <dd className="dl-based-time">
            <LocalClock time={localTime?.time ?? null} />
            <div className="dl-based-readout">
              <p className="dl-big dl-nums">{localTime ? localTime.time : '—'}</p>
              <p className="dl-sub">{localTime ? localTime.date : 'Not configured'}</p>
            </div>
          </dd>
        </div>
        <div className="dl-based-cell dl-based-cell--weather">
          <dt className="dl-overline">Weather</dt>
          <dd className="dl-based-weather">
            <WeatherReadout weather={weather} onRetry={onRetryWeather} />
          </dd>
        </div>
      </dl>

      <div className="dl-based-foot">
        <span className="dl-overline">Time zone</span>
        <span className="dl-based-zone dl-nums">{timezone || '—'}</span>
      </div>
    </div>
  )
}
