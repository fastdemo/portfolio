import { filled, type ProfileContent } from '../../shared/content'
import { githubAvatarUrl, githubProfileUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'

interface IdentityTileProps {
  profile: ProfileContent
}

export function IdentityTile({ profile }: IdentityTileProps) {
  const github = tidy(profile.identity.github.username).replace(/^@/, '')
  const displayName = tidy(profile.identity.name)
  const avatar = githubAvatarUrl(github, profile.identity.avatarUrl)
  const githubUrl = profile.sample ? 'https://github.com/' : githubProfileUrl(github)
  const about = (profile.about ?? []).filter(filled)

  return (
    <section
      id="brd-tile-identity"
      className="brd-tile brd-tile--identity brd-tile--ink"
      aria-labelledby="brd-identity-kicker"
    >
      <div className="brd-tile-inner">
        <header className="brd-head brd-head--identity">
          <p className="brd-kicker" id="brd-identity-kicker">
            GitHub
          </p>
        </header>

        <div className="brd-identity-main">
          <div className={`brd-avatar${avatar ? ' has-image' : ''}`}>
            {avatar ? (
              <img src={avatar} alt="" width="104" height="104" loading="eager" referrerPolicy="no-referrer" />
            ) : null}
          </div>
          <div className="brd-identity-text">
            {displayName ? <p className="brd-identity-name">{displayName}</p> : null}
            {github ? (
              <a className="brd-identity-handle" href={githubUrl} target="_blank" rel="noreferrer">
                <span>@{github}</span>
                <ArrowUpRightIcon />
              </a>
            ) : (
              <p className="brd-identity-handle is-empty" aria-label="GitHub username not set">
                <span aria-hidden="true">—</span>
              </p>
            )}
          </div>
        </div>

        <div className="brd-identity-about">
          {about.length ? (
            about.map((paragraph, index) => <p key={index}>{paragraph}</p>)
          ) : (
            <div className="brd-about-empty" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
