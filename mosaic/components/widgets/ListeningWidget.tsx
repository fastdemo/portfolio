import type { CSSProperties } from 'react'
import type { ProfileContent } from '../../../shared/content'
import { assetUrl, safeExternalUrl, spotifyTrackId, tidy } from '../../../shared/data'
import { ArrowUpRightIcon } from '../../../shared/icons'
import { TileHead } from '../GlassTile'
import { EmptyState } from '../States'

const BAR_HEIGHTS = [5, 10, 7, 12, 6, 9, 4]

function DiscArt({ large = false, empty = false }: { large?: boolean; empty?: boolean }) {
  const classes = [
    'msc-listen-art',
    large ? 'msc-listen-art--lg' : '',
    empty ? 'msc-listen-art--empty' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} aria-hidden="true">
      <span className="msc-disc" />
    </div>
  )
}

export function ListeningRest({ song }: { song: ProfileContent['favorites']['song'] }) {
  const title = tidy(song.title)
  const artist = tidy(song.artist)
  const artwork = assetUrl(song.artwork)
  const hasTrack = Boolean(title || artist || artwork || safeExternalUrl(song.spotifyUrl) || spotifyTrackId(song.spotifyUrl))

  return (
    <div className="msc-listen-rest">
      <TileHead id="msc-listening-title" title="Listening" />

      {hasTrack ? (
        <>
          <div className="msc-listen-artwrap">
            {artwork ? (
              <div className="msc-listen-art">
                <img src={artwork} alt="" loading="lazy" referrerPolicy="no-referrer" />
              </div>
            ) : (
              <DiscArt empty />
            )}
          </div>

          <div className="msc-listen-meta">
            <p className="msc-listen-title">{title || 'Untitled track'}</p>
            <div className="msc-listen-subrow">
              <p className="msc-listen-artist">{artist || 'Unknown artist'}</p>
              <div className="msc-listen-source" aria-hidden="true">
                <span className="msc-bars">
                  {BAR_HEIGHTS.map((height, index) => (
                    <span
                      key={index}
                      className="msc-bar"
                      style={{ '--msc-bar': height } as CSSProperties}
                    />
                  ))}
                </span>
                <span>Spotify</span>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="msc-listen-empty">
          <DiscArt empty />
          <p>No favorite track has been added yet.</p>
        </div>
      )}
    </div>
  )
}

export function ListeningSheet({ song }: { song: ProfileContent['favorites']['song'] }) {
  const title = tidy(song.title)
  const artist = tidy(song.artist)
  const artwork = assetUrl(song.artwork)
  const trackId = spotifyTrackId(song.spotifyUrl)
  const externalUrl = safeExternalUrl(song.spotifyUrl)
  const listenUrl = externalUrl || (trackId ? `https://open.spotify.com/track/${trackId}` : '')
  const hasTrack = Boolean(title || artist || artwork || listenUrl)

  if (!hasTrack) {
    return <EmptyState message="No favorite track has been added yet." />
  }

  const embedUrl = trackId
    ? `https://open.spotify.com/embed/track/${encodeURIComponent(trackId)}?utm_source=generator`
    : ''

  return (
    <div className="msc-listening-sheet">
      <div className="msc-listening-feature">
        {artwork ? (
          <div className="msc-listen-art msc-listen-art--lg">
            <img src={artwork} alt="" loading="lazy" referrerPolicy="no-referrer" />
          </div>
        ) : (
          <DiscArt large empty />
        )}

        <div className="msc-listening-info">
          <p className="msc-micro">Favorite song</p>
          <p className="msc-listening-title">{title || 'Untitled track'}</p>
          <p className="msc-listening-artist">{artist || 'Unknown artist'}</p>
          {listenUrl ? (
            <a
              className="msc-link msc-link--outlined msc-listening-link"
              href={listenUrl}
              target="_blank"
              rel="noreferrer"
            >
              <span>Open in Spotify</span>
              <ArrowUpRightIcon />
            </a>
          ) : null}
        </div>
      </div>

      {embedUrl ? (
        <div className="msc-spotify">
          <iframe
            className="msc-spotify-frame"
            src={embedUrl}
            title={`Spotify player for ${title || 'the favorite song'}`}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        </div>
      ) : null}
    </div>
  )
}
