import type { ProfileContent } from '../../shared/content'
import { tidy } from '../../shared/data'
import type { LocalTime, WeatherState } from '../../shared/hooks'
import { RefreshIcon } from '../../shared/icons'

interface BasedViewProps {
  profile: ProfileContent
  localTime: LocalTime | null
  weather: WeatherState
  onRetryWeather: () => void
}

export function BasedView({ profile, localTime, weather, onRetryWeather }: BasedViewProps) {
  const locality = [tidy(profile.location.city), tidy(profile.location.country)].filter(Boolean).join(', ')
  const timezone = tidy(profile.location.timezone)

  return (
    <div className="lns-based">
      <div className="lns-based-place">
        <p className="lns-based-label">Location</p>
        <p className="lns-based-city">{locality || '—'}</p>
      </div>

      <div className="lns-based-grid">
        <section className="lns-based-block" aria-label="Local time">
          <h3 className="lns-based-label">Local time</h3>
          {localTime ? (
            <>
              <p className="lns-based-time">{localTime.time}</p>
              <p className="lns-based-meta">
                <span>{localTime.date}</span>
                {timezone ? <span>{timezone}</span> : null}
              </p>
            </>
          ) : (
            <>
              <p className="lns-based-time lns-based-time--empty" aria-label="Local time unavailable">
                —
              </p>
              <p className="lns-based-meta">
                <span>{timezone || 'Time zone not set'}</span>
              </p>
            </>
          )}
        </section>

        <section className="lns-based-block" aria-label="Weather">
          <h3 className="lns-based-label">Weather</h3>
          {weather.status === 'ready' ? (
            <>
              <p className="lns-based-temp">{weather.data.temperature}°</p>
              <p className="lns-based-meta">
                <span>{weather.data.label}</span>
                <span>{weather.data.isDay ? 'Day' : 'Night'} · Open-Meteo</span>
              </p>
            </>
          ) : weather.status === 'loading' ? (
            <>
              <p className="lns-based-temp lns-based-temp--loading" aria-label="Loading weather">
                …
              </p>
              <p className="lns-based-meta" aria-hidden="true">
                <span>Loading</span>
              </p>
            </>
          ) : weather.status === 'error' ? (
            <>
              <p className="lns-based-temp lns-based-temp--error">Unavailable</p>
              <p className="lns-based-meta">
                <span>Open-Meteo</span>
                <button type="button" className="lns-retry-inline" onClick={onRetryWeather}>
                  <RefreshIcon />
                  <span>Retry</span>
                </button>
              </p>
            </>
          ) : (
            <>
              <p className="lns-based-temp lns-based-temp--empty" aria-label="Weather not configured">
                —
              </p>
              <p className="lns-based-meta">
                <span>Not configured</span>
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
