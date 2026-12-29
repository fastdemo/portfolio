import type { ReactNode } from 'react'
import type { ProfileContent } from '../../shared/content'
import { assetUrl, safeExternalUrl, spotifyTrackId, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import type { TileId } from '../types'
import { EmptyFrame, Kicker, Tile, TileHead } from './Tile'

interface ListeningTileProps {
  song: ProfileContent['favorites']['song']
  focused: boolean
  onToggleFocus: (id: TileId) => void
}

export function ListeningTile({ song, focused, onToggleFocus }: ListeningTileProps) {
  const trackId = spotifyTrackId(song.spotifyUrl)
  const externalUrl = safeExternalUrl(song.spotifyUrl)
  const artwork = assetUrl(song.artwork)
  const title = tidy(song.title)
  const artist = tidy(song.artist)

  let body: ReactNode

  if (trackId) {
    const embedUrl = `https://open.spotify.com/embed/track/${trackId}?utm_source=generator`
    const listenUrl = externalUrl || `https://open.spotify.com/track/${trackId}`
    body = (
      <div className="brd-listening-embed">
        <div className="brd-spotify-frame">
          <iframe
            src={embedUrl}
            title="Spotify player for the favorite song"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        </div>
        <a className="brd-link" href={listenUrl} target="_blank" rel="noreferrer">
          Open in Spotify
          <ArrowUpRightIcon />
        </a>
      </div>
    )
  } else if (title || artist || artwork) {
    body = (
      <div className="brd-track">
        <div className={`brd-track-art${artwork ? ' has-image' : ''}`}>
          {artwork ? (
            <img src={artwork} alt="" loading="lazy" referrerPolicy="no-referrer" />
          ) : (
            <span className="brd-track-art-mark" aria-hidden="true">
              —
            </span>
          )}
        </div>
        <div className="brd-track-info">
          <p className="brd-track-title">{title || '—'}</p>
          <p className="brd-track-artist">{artist || '—'}</p>
          {externalUrl ? (
            <a className="brd-link" href={externalUrl} target="_blank" rel="noreferrer">
              Open in Spotify
              <ArrowUpRightIcon />
            </a>
          ) : null}
        </div>
      </div>
    )
  } else if (externalUrl) {
    body = (
      <div className="brd-listening-embed">
        <a className="brd-link" href={externalUrl} target="_blank" rel="noreferrer">
          Open favorite song in Spotify
          <ArrowUpRightIcon />
        </a>
      </div>
    )
  } else {
    body = <EmptyFrame left="Spotify" right="Track" caption="Not configured" />
  }

  return (
    <Tile id="listening" ink focused={focused} labelledBy="brd-listening-title">
      <TileHead
        id="listening"
        kicker={<Kicker label="Favorite song" meta="Spotify" />}
        title="Listening"
        titleId="brd-listening-title"
        focused={focused}
        onToggleFocus={onToggleFocus}
      />
      <div className="brd-listening-body">{body}</div>
    </Tile>
  )
}
