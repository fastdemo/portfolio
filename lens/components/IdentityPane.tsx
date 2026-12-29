import type { ProfileContent } from '../../shared/content'
import { githubAvatarUrl, githubProfileUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'

interface IdentityPaneProps {
  profile: ProfileContent
}

export function IdentityPane({ profile }: IdentityPaneProps) {
  const github = tidy(profile.identity.github.username).replace(/^@/, '')
  const displayName = tidy(profile.identity.name)
  const avatar = githubAvatarUrl(github, profile.identity.avatarUrl)
  const githubUrl = profile.sample ? 'https://github.com/' : githubProfileUrl(github)

  return (
    <section className="lns-identity lns-glass" aria-labelledby="lns-identity-title">
      <div className="lns-id-top">
        <div className={`lns-avatar ${avatar ? 'has-image' : ''}`}>
          {avatar ? (
            <img src={avatar} alt="" width="72" height="72" loading="eager" referrerPolicy="no-referrer" />
          ) : (
            <span className="lns-avatar-empty" aria-hidden="true" />
          )}
        </div>
        <div className="lns-id-text">
          <h2 id="lns-identity-title" className="lns-eyebrow">
            GitHub
          </h2>
          {displayName ? <p className="lns-id-name">{displayName}</p> : null}
        </div>
      </div>
      {github ? (
        <a className="lns-id-handle" href={githubUrl} target="_blank" rel="noreferrer">
          <span>@{github}</span>
          <ArrowUpRightIcon />
        </a>
      ) : (
        <p className="lns-id-handle is-empty">
          <span aria-hidden="true">—</span>
          <span className="sr-only">GitHub username not set</span>
        </p>
      )}
    </section>
  )
}
