import type { ProfileContent } from '../../shared/content'
import { assetUrl, safeExternalUrl, spotifyTrackId, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { EmptyState } from './EmptyState'

interface ListeningViewProps {
  song: ProfileContent['favorites']['song']
}

export function ListeningView({ song }: ListeningViewProps) {
  const trackId = spotifyTrackId(song.spotifyUrl)
  const externalUrl = safeExternalUrl(song.spotifyUrl)
  const artwork = assetUrl(song.artwork)
  const title = tidy(song.title)
  const artist = tidy(song.artist)

  if (trackId) {
    const embedUrl = `https://open.spotify.com/embed/track/${trackId}?utm_source=generator`
    const listenUrl = externalUrl || `https://open.spotify.com/track/${trackId}`

    return (
      <div className="lns-spotify">
        <div className="lns-spotify-frame">
          <iframe
            src={embedUrl}
            title="Spotify player for the favorite song"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        </div>
        <a className="lns-link" href={listenUrl} target="_blank" rel="noreferrer">
          <span>Open in Spotify</span>
          <ArrowUpRightIcon />
        </a>
      </div>
    )
  }

  if (title || artist || artwork) {
    return (
      <div className="lns-track">
        <div className="lns-track-art">
          {artwork ? (
            <img src={artwork} alt="" loading="lazy" referrerPolicy="no-referrer" />
          ) : (
            <span className="lns-track-art-empty" aria-hidden="true" />
          )}
        </div>
        <div className="lns-track-info">
          <span className="lns-eyebrow">Spotify</span>
          <div className="lns-track-text">
            <p className="lns-track-title">{title || '—'}</p>
            <p className="lns-track-artist">{artist || '—'}</p>
          </div>
          {externalUrl ? (
            <a className="lns-link" href={externalUrl} target="_blank" rel="noreferrer">
              <span>Open in Spotify</span>
              <ArrowUpRightIcon />
            </a>
          ) : null}
        </div>
      </div>
    )
  }

  if (externalUrl) {
    return (
      <div className="lns-track-fallback">
        <span className="lns-eyebrow">Spotify</span>
        <a className="lns-link" href={externalUrl} target="_blank" rel="noreferrer">
          <span>Open favorite song</span>
          <ArrowUpRightIcon />
        </a>
      </div>
    )
  }

  return <EmptyState label="Spotify" message="No favorite track has been added yet." />
}
