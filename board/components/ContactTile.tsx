import type { ProfileContent } from '../../shared/content'
import { githubProfileUrl, handleWithAt, safeExternalUrl, tidy, xProfileUrl } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import type { TileId } from '../types'
import { CopyButton } from './CopyButton'
import { Kicker, Tile, TileHead } from './Tile'

interface ContactTileProps {
  profile: ProfileContent
  focused: boolean
  onToggleFocus: (id: TileId) => void
}

interface SocialRow {
  key: string
  label: string
  display: string
  url: string
  copyValue: string
  copyLabel: string
}

export function ContactTile({ profile, focused, onToggleFocus }: ContactTileProps) {
  const github = tidy(profile.identity.github.username).replace(/^@/, '')
  const email = tidy(profile.contact.email)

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

  return (
    <Tile id="contact" focused={focused} labelledBy="brd-contact-title">
      <TileHead
        id="contact"
        kicker={<Kicker label="Socials & email" />}
        title="Contact"
        titleId="brd-contact-title"
        focused={focused}
        onToggleFocus={onToggleFocus}
      />

      <div className="brd-contact">
        <div className="brd-contact-email">
          <p className="brd-label">Email</p>
          <div className="brd-contact-email-row">
            {email ? (
              <>
                <a className="brd-email-link" href={`mailto:${email}`}>
                  {email}
                </a>
                <CopyButton value={email} label="Copy email address" />
              </>
            ) : (
              <span className="brd-dash">—</span>
            )}
          </div>
        </div>

        <ul className="brd-contact-list">
          {rows.length ? (
            rows.map((row) => (
              <li className="brd-contact-row" key={row.key}>
                <span className="brd-contact-label">{row.label}</span>
                <span className="brd-contact-value">
                  {row.url ? (
                    <a className="brd-contact-link" href={row.url} target="_blank" rel="noreferrer">
                      <span>{row.display || row.label}</span>
                      <ArrowUpRightIcon />
                    </a>
                  ) : row.display ? (
                    <span className="brd-contact-plain">{row.display}</span>
                  ) : (
                    <span className="brd-dash">—</span>
                  )}
                  {row.copyValue ? <CopyButton value={row.copyValue} label={row.copyLabel} /> : null}
                </span>
              </li>
            ))
          ) : (
            <li className="brd-contact-row">
              <span className="brd-contact-label">Socials</span>
              <span className="brd-contact-value brd-dash">—</span>
            </li>
          )}
        </ul>
      </div>
    </Tile>
  )
}
