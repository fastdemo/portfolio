import type { ProfileContent } from '../../shared/content'
import { assetUrl, safeExternalUrl, spotifyTrackId, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { EmptyFrame } from './EmptyFrame'

interface ListeningChapterProps {
  song: ProfileContent['favorites']['song']
}

export function ListeningChapter({ song }: ListeningChapterProps) {
  const trackId = spotifyTrackId(song.spotifyUrl)
  const externalUrl = safeExternalUrl(song.spotifyUrl)
  const artwork = assetUrl(song.artwork)
  const title = tidy(song.title)
  const artist = tidy(song.artist)

  if (trackId) {
    const embedUrl = `https://open.spotify.com/embed/track/${trackId}?utm_source=generator`
    const listenUrl = externalUrl || `https://open.spotify.com/track/${trackId}`

    return (
      <div className="ldg-listening">
        <div className="ldg-spotify-frame">
          <iframe
            src={embedUrl}
            title="Spotify player for the favorite song"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        </div>
        <a className="ldg-text-link ldg-listening-link" href={listenUrl} target="_blank" rel="noreferrer">
          Open in Spotify
          <ArrowUpRightIcon />
        </a>
      </div>
    )
  }

  if (title || artist || artwork) {
    return (
      <div className="ldg-track">
        <div className="ldg-track-art">
          {artwork ? (
            <img src={artwork} alt="" loading="lazy" referrerPolicy="no-referrer" />
          ) : (
            <span className="ldg-track-art-empty" aria-hidden="true" />
          )}
        </div>
        <div className="ldg-track-info">
          <span className="ldg-kicker">Spotify</span>
          <div className="ldg-track-text">
            <p className="ldg-track-title">{title || '—'}</p>
            <p className="ldg-track-artist">{artist || '—'}</p>
          </div>
          {externalUrl ? (
            <a className="ldg-text-link" href={externalUrl} target="_blank" rel="noreferrer">
              Open in Spotify
              <ArrowUpRightIcon />
            </a>
          ) : null}
        </div>
      </div>
    )
  }

  if (externalUrl) {
    return (
      <div className="ldg-spotify-fallback">
        <span className="ldg-kicker">Spotify</span>
        <a className="ldg-text-link" href={externalUrl} target="_blank" rel="noreferrer">
          Open favorite song
          <ArrowUpRightIcon />
        </a>
      </div>
    )
  }

  return <EmptyFrame left="Spotify" right="Track" />
}
