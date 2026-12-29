import { filled, type ProfileContent } from '../../shared/content'
import { githubAvatarUrl, githubProfileUrl, tidy } from '../../shared/data'
import { ArrowRightIcon, ArrowUpRightIcon } from '../../shared/icons'
import { Reveal } from './Reveal'

interface CoverSpreadProps {
  profile: ProfileContent
  onNavigate: (id: string) => void
}

export function CoverSpread({ profile, onNavigate }: CoverSpreadProps) {
  const github = tidy(profile.identity?.github?.username).replace(/^@/, '')
  const displayName = tidy(profile.identity?.name)
  const avatar = githubAvatarUrl(github, profile.identity?.avatarUrl ?? '')
  const githubUrl = profile.sample ? 'https://github.com/' : githubProfileUrl(github)
  const about = (profile.about ?? []).filter(filled)

  return (
    <section id="fl-cover" className="fl-spread fl-cover" aria-labelledby="fl-cover-name" tabIndex={-1}>
      <Reveal className="fl-cover-top">
        <span className="fl-label">Portfolio</span>
        <span className="fl-label">Issue 05</span>
      </Reveal>

      <Reveal delay={0.05}>
        <h1 id="fl-cover-name" className="fl-cover-name">
          {displayName || 'Portfolio'}
        </h1>
      </Reveal>

      <Reveal className="fl-cover-cols" delay={0.12}>
        <div className="fl-cover-id">
          <div className={`fl-cover-avatar${avatar ? '' : ' fl-cover-avatar--empty'}`}>
            {avatar ? (
              <img src={avatar} alt="" width="256" height="256" loading="eager" referrerPolicy="no-referrer" />
            ) : (
              <span aria-hidden="true">—</span>
            )}
          </div>
          <div className="fl-cover-id-text">
            <p className="fl-label">GitHub</p>
            {github ? (
              <a className="fl-cover-handle" href={githubUrl} target="_blank" rel="noreferrer">
                <span>@{github}</span>
                <ArrowUpRightIcon />
              </a>
            ) : (
              <p className="fl-cover-handle fl-is-empty" aria-label="GitHub username not set">
                <span aria-hidden="true">—</span>
              </p>
            )}
          </div>
        </div>

        <div className="fl-cover-about">
          <p className="fl-label">About</p>
          {about.length ? (
            <div className="fl-cover-about-text">
              {about.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          ) : (
            <p className="fl-cover-about-empty" aria-label="No introduction provided">
              <span aria-hidden="true">—</span>
            </p>
          )}
        </div>

        <div className="fl-cover-next">
          <p className="fl-label">Continue</p>
          <a
            className="fl-cue"
            href="#fl-work"
            onClick={(event) => {
              event.preventDefault()
              onNavigate('fl-work')
            }}
          >
            <span className="fl-cue-line">
              <span>01 — Work</span>
              <span className="fl-cue-box" aria-hidden="true">
                <ArrowRightIcon />
              </span>
            </span>
          </a>
        </div>
      </Reveal>
    </section>
  )
}
