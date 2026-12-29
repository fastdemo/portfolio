import type { ProfileContent } from '../../shared/content'
import {
  githubProfileUrl,
  handleWithAt,
  safeExternalUrl,
  tidy,
  xProfileUrl,
} from '../../shared/data'
import { ArrowRightIcon, ArrowUpRightIcon } from '../../shared/icons'
import { CopyButton } from './CopyButton'
import { EmptyFrame } from './EmptyFrame'
import { Reveal } from './Reveal'
import { SpreadHead } from './SpreadHead'

interface ElsewhereSpreadProps {
  profile: ProfileContent
  onNavigate: (id: string) => void
}

interface SocialRow {
  key: string
  label: string
  display: string
  url: string
  copyValue: string
}

export function ElsewhereSpread({ profile, onNavigate }: ElsewhereSpreadProps) {
  const github = tidy(profile.identity?.github?.username).replace(/^@/, '')
  const email = tidy(profile.contact?.email)

  const socials: SocialRow[] = (profile.socials ?? []).map((social, index) => {
    const platform = tidy(social.platform).toLowerCase()
    const label = tidy(social.label) || tidy(social.platform) || 'Link'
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
    }
  })

  return (
    <section id="fl-elsewhere" className="fl-spread fl-spread--ink fl-elsewhere" aria-labelledby="fl-elsewhere-title" tabIndex={-1}>
      <Reveal>
        <SpreadHead number="09" title="Elsewhere" titleId="fl-elsewhere-title" kicker="Contact and links" />
      </Reveal>

      <div className="fl-elsewhere-body">
        <Reveal className="fl-elsewhere-email" delay={0.05}>
          <p className="fl-label">Email</p>
          {email ? (
            <div className="fl-email-row">
              <a className="fl-email" href={`mailto:${email}`}>
                {email}
              </a>
              <CopyButton value={email} label="Copy email address" />
            </div>
          ) : (
            <p className="fl-empty-inline" aria-label="Email not set">
              <span aria-hidden="true">—</span>
            </p>
          )}
        </Reveal>

        {socials.length ? (
          <Reveal delay={0.08}>
            <ul className="fl-social-list">
              {socials.map((row) => (
                <li className="fl-social-row" key={row.key}>
                  <span className="fl-label fl-social-name">{row.label}</span>
                  <span className="fl-social-handle">{row.display || (row.url ? row.label : '—')}</span>
                  <span className="fl-social-action">
                    {row.url ? (
                      <a className="fl-link" href={row.url} target="_blank" rel="noreferrer">
                        <span>Open</span>
                        <ArrowUpRightIcon />
                      </a>
                    ) : row.copyValue ? (
                      <CopyButton value={row.copyValue} label={`Copy ${row.label} handle`} text="Copy handle" />
                    ) : (
                      <span className="fl-muted" aria-hidden="true">
                        —
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}

        {!email && socials.length === 0 ? (
          <Reveal delay={0.08}>
            <EmptyFrame label="Contact" note="No contact details yet." />
          </Reveal>
        ) : null}
      </div>

      <Reveal className="fl-elsewhere-foot" delay={0.1}>
        <span className="fl-label">Main — Folio</span>
        <button type="button" className="fl-backtop" onClick={() => onNavigate('fl-cover')}>
          <span>Back to cover</span>
          <ArrowRightIcon className="fl-backtop-icon" />
        </button>
      </Reveal>
    </section>
  )
}
