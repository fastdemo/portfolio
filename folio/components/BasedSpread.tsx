import type { ProfileContent } from '../../shared/content'
import { tidy } from '../../shared/data'
import type { LocalTime, WeatherState } from '../../shared/hooks'
import { RefreshIcon } from '../../shared/icons'
import { Reveal } from './Reveal'
import { SpreadHead } from './SpreadHead'

interface BasedSpreadProps {
  profile: ProfileContent
  localTime: LocalTime | null
  weather: WeatherState
  onRetryWeather: () => void
}

export function BasedSpread({ profile, localTime, weather, onRetryWeather }: BasedSpreadProps) {
  const locality = [tidy(profile.location?.city), tidy(profile.location?.country)].filter(Boolean).join(', ')
  const timezone = tidy(profile.location?.timezone)

  let weatherValue = '—'
  let weatherNote = 'Not configured'
  let weatherBusy = false
  let weatherError = false

  if (weather.status === 'ready') {
    weatherValue = `${weather.data.temperature}°`
    weatherNote = weather.data.label
  } else if (weather.status === 'loading') {
    weatherValue = '…'
    weatherNote = 'Loading weather'
    weatherBusy = true
  } else if (weather.status === 'error') {
    weatherNote = 'Weather unavailable'
    weatherError = true
  }

  return (
    <section id="fl-based" className="fl-spread fl-based" aria-labelledby="fl-based-title" tabIndex={-1}>
      <div className="fl-based-grid">
        <div className="fl-based-panel fl-based-place">
          <Reveal>
            <SpreadHead number="04" title="Based" titleId="fl-based-title" kicker="Location" />
          </Reveal>

          <Reveal className="fl-based-bottom" delay={0.08}>
            <div className="fl-based-locality">
              <p className="fl-label">City</p>
              <p className={`fl-locality${locality ? '' : ' fl-is-empty'}`}>{locality || '—'}</p>
            </div>
            <div className="fl-based-time">
              <p className="fl-label">Local time{timezone ? ` · ${timezone}` : ''}</p>
              {localTime ? (
                <p className="fl-time">
                  <span className="fl-time-clock">{localTime.time}</span>
                  <span className="fl-time-date">{localTime.date}</span>
                </p>
              ) : (
                <p className="fl-time" aria-label="Local time unavailable">
                  <span className="fl-time-clock">—</span>
                </p>
              )}
            </div>
          </Reveal>
        </div>

        <div className="fl-based-panel fl-based-sky fl-ink-scope">
          <Reveal>
            <div className="fl-sky-head">
              <p className="fl-label">Weather</p>
              <p className="fl-label">Open-Meteo</p>
            </div>
          </Reveal>

          <Reveal className="fl-weather" delay={0.08}>
            <div className="fl-weather-inner" aria-busy={weatherBusy || undefined}>
              <p className="fl-weather-value">{weatherValue}</p>
              <p className="fl-weather-note">{weatherNote}</p>
              {weatherError ? (
                <button type="button" className="fl-button fl-weather-retry" onClick={onRetryWeather}>
                  <RefreshIcon />
                  <span>Retry</span>
                </button>
              ) : null}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
