import type { ProfileContent } from '../../../shared/content'
import {
  githubAvatarUrl,
  githubProfileUrl,
  handleWithAt,
  tidy,
} from '../../../shared/data'
import { ArrowUpRightIcon } from '../../../shared/icons'
import { ExpandIcon } from '../../icons'
import { EmptyState } from '../States'

interface IdentityData {
  username: string
  handle: string
  name: string
  avatar: string
  githubUrl: string
  paragraphs: string[]
}

function readIdentity(profile: ProfileContent): IdentityData {
  const username = tidy(profile.identity.github.username).replace(/^@/, '')
  const githubUrl = username
    ? profile.sample
      ? 'https://github.com/'
      : githubProfileUrl(username)
    : ''

  return {
    username,
    handle: handleWithAt(username),
    name: tidy(profile.identity.name),
    avatar: githubAvatarUrl(username, profile.identity.avatarUrl),
    githubUrl,
    paragraphs: (profile.about ?? []).map(tidy).filter(Boolean),
  }
}

function Avatar({ src, large = false }: { src: string; large?: boolean }) {
  return (
    <div className={`msc-avatar${large ? ' msc-avatar--lg' : ''}`}>
      {src ? <img src={src} alt="" referrerPolicy="no-referrer" /> : <span aria-hidden="true">—</span>}
    </div>
  )
}

export function IdentityRest({ profile }: { profile: ProfileContent }) {
  const identity = readIdentity(profile)

  return (
    <div className="msc-identity-rest">
      <div className="msc-identity-top">
        <Avatar src={identity.avatar} />
        <div className="msc-identity-id">
          <h2 id="msc-identity-title" className="sr-only">
            About
          </h2>
          <p className="msc-identity-name">{identity.name || 'Portfolio'}</p>
        </div>
        <span className="msc-tile-open" aria-hidden="true">
          <ExpandIcon />
        </span>
      </div>

      <div className="msc-identity-handle-row">
        <p className={`msc-handle${identity.handle ? '' : ' msc-handle--empty'}`}>
          {identity.handle || '—'}
        </p>
        {identity.githubUrl ? (
          <a
            className="msc-icon-link"
            href={identity.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open GitHub for ${identity.handle || 'this profile'}${profile.sample ? ' (sample link)' : ''}`}
            title="GitHub"
          >
            <ArrowUpRightIcon />
          </a>
        ) : null}
      </div>

      <div className="msc-identity-about">
        <p className="msc-micro">About</p>
        {identity.paragraphs.length > 0 ? (
          <p className="msc-identity-excerpt">{identity.paragraphs[0]}</p>
        ) : (
          <p className="msc-empty-inline">No about text has been added yet.</p>
        )}
      </div>
    </div>
  )
}

export function IdentitySheet({ profile }: { profile: ProfileContent }) {
  const identity = readIdentity(profile)

  return (
    <div className="msc-about">
      <div className="msc-about-head">
        <Avatar src={identity.avatar} large />
        <div className="msc-about-id">
          <p className="msc-about-name">{identity.name || 'Portfolio'}</p>
          <p className="msc-about-handle">{identity.handle || '—'}</p>
        </div>
        {identity.githubUrl ? (
          <a
            className="msc-link msc-link--outlined msc-about-github"
            href={identity.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open GitHub${identity.handle ? ` for ${identity.handle}` : ''}${profile.sample ? ' (sample link)' : ''}`}
          >
            <span>GitHub</span>
            <ArrowUpRightIcon />
          </a>
        ) : null}
      </div>

      {identity.paragraphs.length > 0 ? (
        <div className="msc-about-copy">
          {identity.paragraphs.map((paragraph, index) => (
            <p key={`${index}-${paragraph.slice(0, 18)}`}>{paragraph}</p>
          ))}
        </div>
      ) : (
        <EmptyState message="No about text has been added yet." />
      )}
    </div>
  )
}
