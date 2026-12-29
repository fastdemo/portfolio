import type { ProfileContent } from '../../shared/content'
import {
  githubProfileUrl,
  handleWithAt,
  safeExternalUrl,
  tidy,
  xProfileUrl,
} from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { CopyButton } from './CopyButton'
import { EmptyFrame } from './EmptyFrame'

interface ElsewherePanelProps {
  profile: ProfileContent
}

interface SocialRow {
  key: string
  label: string
  display: string
  url: string
  copyValue: string
  copyLabel: string
}

export function ElsewherePanel({ profile }: ElsewherePanelProps) {
  const github = tidy(profile.identity.github.username).replace(/^@/, '')

  const rows: SocialRow[] = (profile.socials ?? []).map((social, index) => {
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

  if (rows.length === 0 && !email) {
    return <EmptyFrame left="Elsewhere" right="Contact" note="No profiles or contact set." />
  }

  return (
    <div className="dl-elsewhere">
      {rows.length ? (
        <section className="dl-contact-group" aria-labelledby="dl-contact-profiles">
          <h3 id="dl-contact-profiles" className="dl-overline">
            Profiles
          </h3>
          <ul className="dl-contact-list">
            {rows.map((row) => (
              <li className="dl-contact-row" key={row.key}>
                <span className="dl-contact-label">{row.label}</span>
                <span className="dl-contact-value">
                  {row.url ? (
                    <a className="dl-contact-link" href={row.url} target="_blank" rel="noreferrer">
                      <span>{row.display || row.label}</span>
                      <ArrowUpRightIcon />
                    </a>
                  ) : row.display ? (
                    <span className="dl-contact-plain">{row.display}</span>
                  ) : (
                    <span className="dl-dash">—</span>
                  )}
                </span>
                <span className="dl-contact-action">
                  {row.copyValue ? <CopyButton value={row.copyValue} label={row.copyLabel} /> : null}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {email ? (
        <section className="dl-contact-group" aria-labelledby="dl-contact-direct">
          <h3 id="dl-contact-direct" className="dl-overline">
            Contact
          </h3>
          <ul className="dl-contact-list">
            <li className="dl-contact-row">
              <span className="dl-contact-label">Email</span>
              <span className="dl-contact-value">
                <a className="dl-contact-link dl-contact-link--mail" href={`mailto:${email}`}>
                  <span>{email}</span>
                </a>
              </span>
              <span className="dl-contact-action">
                <CopyButton value={email} label="Copy email address" />
              </span>
            </li>
          </ul>
        </section>
      ) : (
        <section className="dl-contact-group" aria-label="Contact">
          <EmptyFrame left="Email" right="Contact" note="No email address set." />
        </section>
      )}
    </div>
  )
}
