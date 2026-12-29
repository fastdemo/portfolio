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
import { EmptyState } from './EmptyState'

interface ElsewhereViewProps {
  profile: ProfileContent
}

interface ContactRow {
  key: string
  label: string
  display: string
  url: string
  copyValue: string
  copyLabel: string
}

export function ElsewhereView({ profile }: ElsewhereViewProps) {
  const github = tidy(profile.identity.github.username).replace(/^@/, '')

  const rows: ContactRow[] = (profile.socials ?? []).map((social, index) => {
    const platform = tidy(social.platform).toLowerCase()
    const label = tidy(social.label) || tidy(social.platform) || 'Social'
    let handle = tidy(social.handle)
    let url = safeExternalUrl(social.url)

    if (platform === 'github') {
      if (!handle) handle = github
      if (!url && handle) url = profile.sample ? 'https://github.com/' : githubProfileUrl(handle)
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
    return <EmptyState label="Contact" message="No social links or email are set." />
  }

  return (
    <ul className="lns-contact-list">
      {rows.map((row) => (
        <li className="lns-contact-row" key={row.key}>
          <span className="lns-contact-label">{row.label}</span>
          <span className="lns-contact-value">
            <span className="lns-contact-main">
              {row.url ? (
                <a className="lns-contact-link" href={row.url} target="_blank" rel="noreferrer">
                  <span>{row.display || row.label}</span>
                  <ArrowUpRightIcon />
                </a>
              ) : row.display ? (
                <span className="lns-contact-text">{row.display}</span>
              ) : (
                <span className="lns-dash" aria-label="Not set">
                  —
                </span>
              )}
            </span>
            {row.copyValue ? <CopyButton value={row.copyValue} label={row.copyLabel} /> : null}
          </span>
        </li>
      ))}
      <li className="lns-contact-row">
        <span className="lns-contact-label">Email</span>
        <span className="lns-contact-value">
          <span className="lns-contact-main">
            {email ? (
              <a className="lns-contact-link" href={`mailto:${email}`}>
                <span>{email}</span>
              </a>
            ) : (
              <span className="lns-dash" aria-label="Not set">
                —
              </span>
            )}
          </span>
          {email ? <CopyButton value={email} label="Copy email address" /> : null}
        </span>
      </li>
    </ul>
  )
}
