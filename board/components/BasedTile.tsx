import type { ProfileContent } from '../../shared/content'
import { tidy } from '../../shared/data'
import type { LocalTime, WeatherState } from '../../shared/hooks'
import { RefreshIcon } from '../../shared/icons'
import type { TileId } from '../types'
import { Kicker, Tile, TileHead } from './Tile'

interface BasedTileProps {
  location: ProfileContent['location']
  localTime: LocalTime | null
  weather: WeatherState
  onRetryWeather: () => void
  focused: boolean
  onToggleFocus: (id: TileId) => void
}

function WeatherValue({ weather, onRetry }: { weather: WeatherState; onRetry: () => void }) {
  if (weather.status === 'ready') {
    return (
      <p className="brd-weather">
        <span className="brd-weather-temp">{weather.data.temperature}°</span>
        <span className="brd-weather-label">{weather.data.label}</span>
      </p>
    )
  }

  if (weather.status === 'loading') {
    return (
      <p className="brd-weather" aria-label="Loading weather">
        <span className="brd-weather-pending" aria-hidden="true">
          …
        </span>
      </p>
    )
  }

  if (weather.status === 'error') {
    return (
      <div className="brd-weather-error">
        <span>Unavailable</span>
        <button type="button" className="brd-retry" onClick={onRetry}>
          <RefreshIcon />
          Retry
        </button>
      </div>
    )
  }

  return (
    <p className="brd-weather is-empty" aria-label="Weather not configured">
      <span aria-hidden="true">—</span>
    </p>
  )
}

export function BasedTile({
  location,
  localTime,
  weather,
  onRetryWeather,
  focused,
  onToggleFocus,
}: BasedTileProps) {
  const place = [tidy(location.city), tidy(location.country)].filter(Boolean).join(', ')

  return (
    <Tile id="based" focused={focused} labelledBy="brd-based-title">
      <TileHead
        id="based"
        kicker={<Kicker label="Based" />}
        title={place || '—'}
        titleId="brd-based-title"
        focusLabel="Based"
        focused={focused}
        onToggleFocus={onToggleFocus}
      />

      <div className="brd-based-grid">
        <div className="brd-based-block">
          <p className="brd-label">Local time</p>
          {localTime ? (
            <p className="brd-time">
              <span className="brd-time-clock">{localTime.time}</span>
              <span className="brd-time-date">{localTime.date}</span>
            </p>
          ) : (
            <p className="brd-time is-empty" aria-label="Local time not configured">
              <span aria-hidden="true">—</span>
            </p>
          )}
        </div>

        <div className="brd-based-block">
          <p className="brd-label">Weather</p>
          <WeatherValue weather={weather} onRetry={onRetryWeather} />
        </div>
      </div>
    </Tile>
  )
}
