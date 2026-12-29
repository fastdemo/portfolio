import type { ReactNode } from 'react'
import { filled, type ProfileContent } from '../../shared/content'
import {
  githubAvatarUrl,
  githubProfileUrl,
  handleWithAt,
  safeExternalUrl,
  tidy,
  xProfileUrl,
} from '../../shared/data'
import type { LocalTime, WeatherState } from '../../shared/hooks'
import { ArrowUpRightIcon, RefreshIcon } from '../../shared/icons'
import { CopyButton } from './CopyButton'

interface SpineProps {
  profile: ProfileContent
  localTime: LocalTime | null
  weather: WeatherState
  onRetryWeather: () => void
}

interface SocialRow {
  key: string
  label: string
  display: string
  url: string
  copyValue: string
  copyLabel: string
}

function weatherValue(weather: WeatherState, onRetry: () => void): ReactNode {
  if (weather.status === 'ready') {
    return `${weather.data.temperature}° · ${weather.data.label}`
  }
  if (weather.status === 'loading') {
    return (
      <span className="ldg-muted" aria-label="Loading weather">
        …
      </span>
    )
  }
  if (weather.status === 'error') {
    return (
      <span className="ldg-weather-error">
        <span>Unavailable</span>
        <button type="button" className="ldg-icon-button" onClick={onRetry} aria-label="Retry weather">
          <RefreshIcon />
        </button>
      </span>
    )
  }
  return <span className="ldg-dash">—</span>
}

export function Spine({ profile, localTime, weather, onRetryWeather }: SpineProps) {
  const github = tidy(profile.identity.github.username).replace(/^@/, '')
  const displayName = tidy(profile.identity.name)
  const avatar = githubAvatarUrl(github, profile.identity.avatarUrl)
  const githubUrl = profile.sample ? 'https://github.com/' : githubProfileUrl(github)
  const about = profile.about.filter(filled)
  const stack = profile.stack ?? []

  const socialRows: SocialRow[] = (profile.socials ?? []).map((social, index) => {
    const platform = tidy(social.platform).toLowerCase()
    const label = tidy(social.label) || tidy(social.platform) || 'Social'
    let handle = tidy(social.handle)
    let url = safeExternalUrl(social.url)

    if (platform === 'github') {
      if (!handle) handle = github
      if (!url && handle) url = githubProfileUrl(handle)
    }
    if (platform === 'x' || platform === 'twitter') {
      if (!url && handle) url = xProfileUrl(handle)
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

  const email = tidy(profile.contact.email)
  const locality = [tidy(profile.location.city), tidy(profile.location.country)].filter(Boolean).join(', ')

  return (
    <>
      <section className="ldg-identity" aria-labelledby="ldg-identity-label">
        <div className="ldg-section-head">
          <h2 id="ldg-identity-label" className="ldg-kicker">
            GitHub
          </h2>
        </div>
        <div className="ldg-id-row">
          <div className={`ldg-avatar ${avatar ? 'has-image' : ''}`}>
            {avatar ? (
              <img src={avatar} alt="" width="96" height="96" loading="eager" referrerPolicy="no-referrer" />
            ) : (
              <span className="ldg-avatar-cross" aria-hidden="true" />
            )}
          </div>
          <div className="ldg-id-text">
            {displayName ? <p className="ldg-id-name">{displayName}</p> : null}
            {github ? (
              <a className="ldg-id-handle" href={githubUrl} target="_blank" rel="noreferrer">
                <span>@{github}</span>
                <ArrowUpRightIcon />
              </a>
            ) : (
              <p className="ldg-id-handle is-empty" aria-label="GitHub username not set">
                <span aria-hidden="true">—</span>
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="ldg-about" aria-labelledby="ldg-about-label">
        <div className="ldg-section-head">
          <h2 id="ldg-about-label" className="ldg-kicker">
            About
          </h2>
        </div>
        {about.length ? (
          <div className="ldg-about-text">
            {about.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        ) : (
          <div className="ldg-about-empty" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}
      </section>

      <section className="ldg-stack" aria-labelledby="ldg-stack-label">
        <div className="ldg-section-head">
          <h2 id="ldg-stack-label" className="ldg-kicker">
            Stack
          </h2>
        </div>
        {stack.length ? (
          <dl className="ldg-stack-list">
            {stack.map((group, index) => {
              const items = (group.items ?? []).map(tidy).filter(Boolean)
              return (
                <div className="ldg-stack-row" key={group.id || `${group.label}-${index}`}>
                  <dt>{tidy(group.label) || '—'}</dt>
                  <dd className={items.length ? '' : 'ldg-dash'}>{items.length ? items.join(', ') : '—'}</dd>
                </div>
              )
            })}
          </dl>
        ) : (
          <span className="ldg-dash">—</span>
        )}
      </section>

      <div className="ldg-meta">
        <section className="ldg-meta-block" aria-labelledby="ldg-elsewhere-label">
          <div className="ldg-section-head">
            <h2 id="ldg-elsewhere-label" className="ldg-kicker">
              Elsewhere
            </h2>
          </div>
          <ul className="ldg-meta-list">
            {socialRows.map((row) => (
              <li className="ldg-meta-row" key={row.key}>
                <span className="ldg-meta-label">{row.label}</span>
                <span className="ldg-meta-value">
                  {row.url ? (
                    <a className="ldg-meta-link" href={row.url} target="_blank" rel="noreferrer">
                      <span>{row.display || row.label}</span>
                      <ArrowUpRightIcon />
                    </a>
                  ) : row.display ? (
                    <span>{row.display}</span>
                  ) : (
                    <span className="ldg-dash">—</span>
                  )}
                  {row.copyValue ? <CopyButton value={row.copyValue} label={row.copyLabel} /> : null}
                </span>
              </li>
            ))}
            <li className="ldg-meta-row">
              <span className="ldg-meta-label">Email</span>
              <span className="ldg-meta-value">
                {email ? (
                  <>
                    <a className="ldg-meta-link" href={`mailto:${email}`}>
                      {email}
                    </a>
                    <CopyButton value={email} label="Copy email address" />
                  </>
                ) : (
                  <span className="ldg-dash">—</span>
                )}
              </span>
            </li>
          </ul>
        </section>

        <section className="ldg-meta-block" aria-labelledby="ldg-based-label">
          <div className="ldg-section-head">
            <h2 id="ldg-based-label" className="ldg-kicker">
              Based
            </h2>
          </div>
          <dl className="ldg-meta-list">
            <div className="ldg-meta-row">
              <dt className="ldg-meta-label">City</dt>
              <dd className={`ldg-meta-value ${locality ? '' : 'ldg-dash'}`}>{locality || '—'}</dd>
            </div>
            <div className="ldg-meta-row">
              <dt className="ldg-meta-label">Local time</dt>
              <dd className={`ldg-meta-value ${localTime ? 'ldg-time' : 'ldg-dash'}`}>
                {localTime ? (
                  <>
                    <span>{localTime.time}</span>
                    <span className="ldg-time-date">{localTime.date}</span>
                  </>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div className="ldg-meta-row">
              <dt className="ldg-meta-label">Weather</dt>
              <dd className="ldg-meta-value">{weatherValue(weather, onRetryWeather)}</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  )
}
