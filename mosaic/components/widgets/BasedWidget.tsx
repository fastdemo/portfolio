import type { ProfileContent } from '../../../shared/content'
import {
  githubProfileUrl,
  handleWithAt,
  safeExternalUrl,
  tidy,
  xProfileUrl,
} from '../../../shared/data'
import type { LocalTime, WeatherState } from '../../../shared/hooks'
import { ArrowUpRightIcon, RefreshIcon } from '../../../shared/icons'
import { formatFullLocalDate } from '../../format'
import { ExpandIcon } from '../../icons'
import { CopyButton } from '../CopyButton'

interface ContactRow {
  key: string
  label: string
  display: string
  url: string
  copyValue: string
  copyLabel: string
}

function buildContactRows(profile: ProfileContent): ContactRow[] {
  const github = tidy(profile.identity.github.username).replace(/^@/, '')

  return (profile.socials ?? []).map((social, index) => {
    const platform = tidy(social.platform).toLowerCase()
    const label = tidy(social.label) || tidy(social.platform) || 'Social'
    let handle = tidy(social.handle)
    let url = safeExternalUrl(social.url)

    if (platform === 'github') {
      if (!handle) handle = github
      if (!url && handle) url = profile.sample ? 'https://github.com/' : githubProfileUrl(handle)
    }

    if (platform === 'x' || platform === 'twitter') {
      if (!url && handle) url = profile.sample ? 'https://x.com/' : xProfileUrl(handle)
    }

    return {
      key: `${platform || 'social'}-${index}`,
      label,
      display: handleWithAt(handle),
      url,
      copyValue: platform === 'discord' && handle ? handleWithAt(handle) : '',
      copyLabel: `Copy ${label} handle`,
    }
  })
}

function WeatherInline({
  weather,
  onRetry,
}: {
  weather: WeatherState
  onRetry: () => void
}) {
  if (weather.status === 'ready') {
    return (
      <p className="msc-weather-line">
        <span>{weather.data.temperature}°</span>
        <span className="msc-weather-sep" aria-hidden="true">
          ·
        </span>
        <span>{weather.data.label}</span>
      </p>
    )
  }

  if (weather.status === 'loading') {
    return (
      <p className="msc-weather-line msc-weather-line--muted" role="status">
        Weather loading…
      </p>
    )
  }

  if (weather.status === 'error') {
    return (
      <p className="msc-weather-line msc-weather-line--error">
        <span>Weather unavailable</span>
        <button type="button" className="msc-retry-inline" onClick={onRetry}>
          <RefreshIcon />
          <span>Retry</span>
        </button>
      </p>
    )
  }

  return <p className="msc-weather-line msc-weather-line--muted">Weather not configured</p>
}

function WeatherDetail({
  weather,
  onRetry,
}: {
  weather: WeatherState
  onRetry: () => void
}) {
  if (weather.status === 'ready') {
    return (
      <div className="msc-weather-detail">
        <p className="msc-weather-big">{weather.data.temperature}°</p>
        <div className="msc-weather-detail-copy">
          <p className="msc-weather-desc">{weather.data.label}</p>
          <p className="msc-weather-meta">
            {weather.data.isDay ? 'Day' : 'Night'} · Open-Meteo
          </p>
        </div>
      </div>
    )
  }

  if (weather.status === 'loading') {
    return (
      <div className="msc-weather-detail" role="status">
        <p className="msc-weather-big msc-weather-big--muted" aria-hidden="true">
          …
        </p>
        <div className="msc-weather-detail-copy">
          <p className="msc-weather-desc">Loading weather…</p>
          <p className="msc-weather-meta">Open-Meteo</p>
        </div>
      </div>
    )
  }

  if (weather.status === 'error') {
    return (
      <div className="msc-weather-detail">
        <p className="msc-weather-big msc-weather-big--error">—</p>
        <div className="msc-weather-detail-copy">
          <p className="msc-weather-desc">Weather unavailable</p>
          <p className="msc-weather-meta">
            <span>Open-Meteo</span>
            <button type="button" className="msc-retry-inline" onClick={onRetry}>
              <RefreshIcon />
              <span>Retry</span>
            </button>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="msc-weather-detail">
      <p className="msc-weather-big msc-weather-big--muted" aria-hidden="true">
        —
      </p>
      <div className="msc-weather-detail-copy">
        <p className="msc-weather-desc">Not configured</p>
        <p className="msc-weather-meta">Coordinates missing</p>
      </div>
    </div>
  )
}

interface BasedProps {
  profile: ProfileContent
  localTime: LocalTime | null
  weather: WeatherState
  onRetryWeather: () => void
}

export function BasedRest({ profile, localTime, weather, onRetryWeather }: BasedProps) {
  const locality = [tidy(profile.location.city), tidy(profile.location.country)]
    .filter(Boolean)
    .join(', ')
  const rows = buildContactRows(profile)
  const email = tidy(profile.contact.email)

  return (
    <div className="msc-based-rest">
      <h2 id="msc-based-tile-title" className="sr-only">
        Based &amp; Contact
      </h2>

      <section className="msc-based-col msc-based-col--place" aria-labelledby="msc-based-col-title">
        <div className="msc-col-head">
          <h3 id="msc-based-col-title" className="msc-col-title">
            Based
          </h3>
        </div>
        <p className="msc-locality">{locality || '—'}</p>
        {localTime ? (
          <p className="msc-time-inline">
            <span className="msc-time-inline-value">{localTime.time}</span>
            <span className="msc-time-inline-date">{localTime.date}</span>
          </p>
        ) : (
          <p className="msc-muted msc-time-unavailable">Time unavailable</p>
        )}
        <WeatherInline weather={weather} onRetry={onRetryWeather} />
      </section>

      <section className="msc-based-col msc-based-col--contact" aria-labelledby="msc-contact-col-title">
        <div className="msc-col-head">
          <h3 id="msc-contact-col-title" className="msc-col-title">
            Contact
          </h3>
          <span className="msc-tile-open" aria-hidden="true">
            <ExpandIcon />
          </span>
        </div>

        {rows.length === 0 && !email ? (
          <p className="msc-empty-inline">No contact details yet.</p>
        ) : (
          <ul className="msc-contact-compact">
            {rows.map((row) => (
              <li key={row.key}>
                <span className="msc-contact-compact-label">{row.label}</span>
                <span className="msc-contact-compact-value">
                  {row.url ? (
                    <a
                      href={row.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${row.label}${row.display ? `: ${row.display}` : ''} (opens in new tab)`}
                    >
                      {row.display || row.label}
                    </a>
                  ) : (
                    row.display || '—'
                  )}
                </span>
              </li>
            ))}
            <li>
              <span className="msc-contact-compact-label">Email</span>
              <span className="msc-contact-compact-value">
                {email ? <a href={`mailto:${email}`}>{email}</a> : '—'}
              </span>
            </li>
          </ul>
        )}
      </section>
    </div>
  )
}

export function BasedSheet({ profile, localTime, weather, onRetryWeather }: BasedProps) {
  const city = tidy(profile.location.city)
  const country = tidy(profile.location.country)
  const locality = [city, country].filter(Boolean).join(', ')
  const timezone = tidy(profile.location.timezone)
  const rows = buildContactRows(profile)
  const email = tidy(profile.contact.email)
  const fullDate = localTime ? formatFullLocalDate(timezone) : ''

  return (
    <div className="msc-based-sheet">
      <div className="msc-based-sheet-grid">
        <section className="msc-sheet-section msc-sheet-place" aria-labelledby="msc-sheet-based-label">
          <p className="msc-micro" id="msc-sheet-based-label">
            Based
          </p>
          <p className="msc-sheet-locality">{locality || '—'}</p>

          <p className="msc-sheet-clock">{localTime ? localTime.time : '—'}</p>
          {localTime ? (
            <p className="msc-sheet-date">{fullDate || localTime.date}</p>
          ) : (
            <p className="msc-sheet-date msc-muted">Time unavailable</p>
          )}
          <p className="msc-sheet-tz">{timezone || 'Time zone not set'}</p>

          <div className="msc-sheet-weather">
            <p className="msc-micro">Weather</p>
            <WeatherDetail weather={weather} onRetry={onRetryWeather} />
          </div>
        </section>

        <section className="msc-sheet-section msc-sheet-contact" aria-labelledby="msc-sheet-contact-label">
          <p className="msc-micro" id="msc-sheet-contact-label">
            Contact
          </p>

          {rows.length === 0 && !email ? (
            <p className="msc-empty-inline">No social links or email are set.</p>
          ) : (
            <ul className="msc-contact-list">
              {rows.map((row) => (
                <li className="msc-contact-row" key={row.key}>
                  <span className="msc-contact-label">{row.label}</span>
                  <span className="msc-contact-main">
                    {row.url ? (
                      <a
                        className="msc-contact-link"
                        href={row.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${row.label}${row.display ? `: ${row.display}` : ''} (opens in new tab)`}
                      >
                        <span>{row.display || row.label}</span>
                        <ArrowUpRightIcon />
                      </a>
                    ) : (
                      <span className="msc-contact-plain">{row.display || '—'}</span>
                    )}
                    {row.copyValue ? (
                      <CopyButton value={row.copyValue} label={row.copyLabel} />
                    ) : null}
                  </span>
                </li>
              ))}

              <li className="msc-contact-row">
                <span className="msc-contact-label">Email</span>
                <span className="msc-contact-main">
                  {email ? (
                    <a className="msc-contact-link" href={`mailto:${email}`}>
                      <span>{email}</span>
                    </a>
                  ) : (
                    <span className="msc-contact-plain">—</span>
                  )}
                  {email ? <CopyButton value={email} label="Copy email address" /> : null}
                </span>
              </li>
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
