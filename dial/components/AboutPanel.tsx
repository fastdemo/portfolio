import type { ProfileContent } from '../../shared/content'
import { githubAvatarUrl, githubProfileUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'

interface AboutPanelProps {
  profile: ProfileContent
}

export function AboutPanel({ profile }: AboutPanelProps) {
  const github = tidy(profile.identity.github.username).replace(/^@/, '')
  const displayName = tidy(profile.identity.name)
  const avatar = githubAvatarUrl(github, profile.identity.avatarUrl)
  const githubUrl = profile.sample ? 'https://github.com/' : githubProfileUrl(github)
  const about = (profile.about ?? []).map(tidy).filter(Boolean)

  return (
    <div className="dl-about">
      <div className="dl-about-id">
        <div className={`dl-avatar ${avatar ? 'has-image' : ''}`}>
          {avatar ? (
            <img src={avatar} alt="" width="140" height="140" loading="eager" referrerPolicy="no-referrer" />
          ) : (
            <span className="dl-avatar-cross" aria-hidden="true" />
          )}
        </div>
        <div className="dl-about-names">
          <p className="dl-overline">GitHub</p>
          {displayName ? <p className="dl-about-name">{displayName}</p> : null}
          {github ? (
            <a className="dl-about-handle" href={githubUrl} target="_blank" rel="noreferrer">
              <span>@{github}</span>
              <ArrowUpRightIcon />
            </a>
          ) : (
            <p className="dl-about-handle is-empty" aria-label="GitHub username not set">
              <span aria-hidden="true">—</span>
            </p>
          )}
        </div>
      </div>

      <div className="dl-about-body">
        {about.length ? (
          about.map((paragraph, index) => <p key={index}>{paragraph}</p>)
        ) : (
          <>
            <div className="dl-about-empty" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <p className="sr-only">No introduction provided.</p>
          </>
        )}
      </div>
    </div>
  )
}
