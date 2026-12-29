import type { MalState } from '../../shared/hooks'
import { ArrowUpRightIcon } from '../../shared/icons'
import { pad2 } from '../lib/format'
import { EmptyState } from './EmptyState'
import { Notice } from './Notice'

interface FavoritesViewProps {
  kind: 'anime' | 'manga'
  state: MalState
  retry: () => void
}

const SKELETON_ITEMS = [0, 1, 2, 3, 4, 5]

export function FavoritesView({ kind, state, retry }: FavoritesViewProps) {
  const label = kind === 'anime' ? 'Anime' : 'Manga'

  if (state.status === 'error') {
    // Keep the shared hook's specific messages; soften raw network errors ("Failed to fetch").
    const known = state.message.startsWith('MyAnimeList') || state.message.startsWith('Sample favorites')
    return (
      <Notice
        message={known ? state.message : 'MyAnimeList favorites are unavailable right now.'}
        onRetry={retry}
      />
    )
  }

  if (state.status === 'unconfigured') {
    return <EmptyState label="MyAnimeList" message={`No MyAnimeList username is set for ${kind} favorites.`} />
  }

  if (state.status === 'loading') {
    return (
      <div aria-busy="true">
        <p className="sr-only">Loading {kind} favorites from MyAnimeList.</p>
        <ol className="lns-fav-grid" aria-hidden="true">
          {SKELETON_ITEMS.map((item) => (
            <li className="lns-fav-item" key={item}>
              <span className="lns-fav-index">{pad2(item + 1)}</span>
              <span className="lns-fav-cover lns-fav-cover--skeleton" />
              <span className="lns-fav-title-skeleton" />
            </li>
          ))}
        </ol>
      </div>
    )
  }

  const entries = state.data[kind]

  if (entries.length === 0) {
    return <EmptyState label={label} message={`No ${kind} favorites have been added yet.`} />
  }

  return (
    <ol className="lns-fav-grid">
      {entries.map((entry, index) => {
        const body = (
          <>
            <span className="lns-fav-index">{pad2(index + 1)}</span>
            <span className="lns-fav-cover">
              {entry.image ? (
                <img src={entry.image} alt="" loading="lazy" referrerPolicy="no-referrer" />
              ) : (
                <span className="lns-fav-cover-empty" aria-hidden="true" />
              )}
            </span>
            <span className="lns-fav-title">
              <span>{entry.title}</span>
              {entry.url ? <ArrowUpRightIcon /> : null}
            </span>
          </>
        )

        return (
          <li className="lns-fav-item" key={entry.key}>
            {entry.url ? (
              <a className="lns-fav-link" href={entry.url} target="_blank" rel="noreferrer">
                {body}
              </a>
            ) : (
              <div className="lns-fav-link">{body}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
