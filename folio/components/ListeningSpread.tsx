import type { ProfileContent } from '../../shared/content'
import { assetUrl, safeExternalUrl, spotifyTrackId, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { EmptyFrame } from './EmptyFrame'
import { Reveal } from './Reveal'
import { SpreadHead } from './SpreadHead'

interface ListeningSpreadProps {
  song: ProfileContent['favorites']['song']
}

export function ListeningSpread({ song }: ListeningSpreadProps) {
  const trackId = spotifyTrackId(song?.spotifyUrl ?? '')
  const externalUrl = safeExternalUrl(song?.spotifyUrl)
  const artwork = assetUrl(song?.artwork)
  const title = tidy(song?.title)
  const artist = tidy(song?.artist)
  const listenUrl = externalUrl || (trackId ? `https://open.spotify.com/track/${trackId}` : '')
  const embedUrl = trackId ? `https://open.spotify.com/embed/track/${trackId}?utm_source=generator` : ''
  const hasTrack = Boolean(title || artist || artwork || externalUrl || trackId)

  return (
    <section id="fl-listening" className="fl-spread fl-spread--ink fl-listening" aria-labelledby="fl-listening-title" tabIndex={-1}>
      <Reveal>
        <SpreadHead number="05" title="Listening" titleId="fl-listening-title" kicker="Spotify" />
      </Reveal>

      {hasTrack ? (
        <div className="fl-listening-grid">
          <Reveal>
            <figure className="fl-track-art">
              {artwork ? (
                <img src={artwork} alt="" loading="lazy" referrerPolicy="no-referrer" />
              ) : (
                <span className="fl-track-art-empty" aria-hidden="true">
                  —
                </span>
              )}
            </figure>
          </Reveal>

          <Reveal className="fl-listening-info" delay={0.08}>
            <p className="fl-label">Favorite track</p>
            <h3 className="fl-track-title">{title || '—'}</h3>
            {artist ? <p className="fl-track-artist">{artist}</p> : null}

            {embedUrl ? (
              <div className="fl-spotify">
                <iframe
                  className="fl-spotify-frame"
                  src={embedUrl}
                  title="Spotify player for the favorite song"
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                />
              </div>
            ) : null}

            {listenUrl ? (
              <a className="fl-link fl-listening-link" href={listenUrl} target="_blank" rel="noreferrer">
                <span>Open in Spotify</span>
                <ArrowUpRightIcon />
              </a>
            ) : null}
          </Reveal>
        </div>
      ) : (
        <Reveal delay={0.05}>
          <EmptyFrame label="Spotify" note="No favorite track set." />
        </Reveal>
      )}
    </section>
  )
}
