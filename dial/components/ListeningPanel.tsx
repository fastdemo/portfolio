import type { ProfileContent } from '../../shared/content'
import { assetUrl, safeExternalUrl, spotifyTrackId, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { EmptyFrame } from './EmptyFrame'

interface ListeningPanelProps {
  song: ProfileContent['favorites']['song']
}

export function ListeningPanel({ song }: ListeningPanelProps) {
  const trackId = spotifyTrackId(song.spotifyUrl)
  const externalUrl = safeExternalUrl(song.spotifyUrl)
  const artwork = assetUrl(song.artwork)
  const title = tidy(song.title)
  const artist = tidy(song.artist)

  if (trackId) {
    const embedUrl = `https://open.spotify.com/embed/track/${trackId}?utm_source=generator`
    const listenUrl = externalUrl || `https://open.spotify.com/track/${trackId}`
    return (
      <div className="dl-listen">
        <div className="dl-spotify">
          <iframe
            src={embedUrl}
            title="Spotify player for the favorite song"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        </div>
        <a className="dl-text-link" href={listenUrl} target="_blank" rel="noreferrer">
          Open in Spotify
          <ArrowUpRightIcon />
        </a>
      </div>
    )
  }

  if (title || artist || artwork) {
    return (
      <div className="dl-listen">
        <div className="dl-track">
          <div className="dl-track-art">
            {artwork ? (
              <img src={artwork} alt="" loading="lazy" referrerPolicy="no-referrer" />
            ) : (
              <span className="dl-media-cross" aria-hidden="true" />
            )}
          </div>
          <div className="dl-track-info">
            <p className="dl-overline">Favorite song · Spotify</p>
            <div className="dl-track-text">
              <p className="dl-track-title">{title || '—'}</p>
              <p className="dl-track-artist">{artist || '—'}</p>
            </div>
            {externalUrl ? (
              <a className="dl-text-link" href={externalUrl} target="_blank" rel="noreferrer">
                Open in Spotify
                <ArrowUpRightIcon />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    )
  }

  if (externalUrl) {
    return (
      <div className="dl-listen">
        <div className="dl-listen-fallback">
          <p className="dl-overline">Spotify</p>
          <a className="dl-text-link" href={externalUrl} target="_blank" rel="noreferrer">
            Open favorite song
            <ArrowUpRightIcon />
          </a>
        </div>
      </div>
    )
  }

  return <EmptyFrame left="Spotify" right="Track" note="No favorite song set." />
}
