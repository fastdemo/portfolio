import type { MalState } from '../../shared/hooks'
import { ArrowUpRightIcon } from '../../shared/icons'
import { EmptyFrame } from './EmptyFrame'
import { Notice } from './Notice'

interface MalChapterProps {
  kind: 'anime' | 'manga'
  state: MalState
  retry: () => void
}

export function MalChapter({ kind, state, retry }: MalChapterProps) {
  const title = kind === 'anime' ? 'Anime' : 'Manga'

  if (state.status === 'error') {
    return <Notice message={state.message} onRetry={retry} />
  }

  if (state.status === 'unconfigured') {
    return <EmptyFrame left="MyAnimeList" right={title} />
  }

  if (state.status === 'loading') {
    return (
      <div aria-busy="true">
        <p className="sr-only">Loading {kind} favorites from MyAnimeList.</p>
        <ol className="ldg-fav-grid" aria-hidden="true">
          {[0, 1, 2, 3].map((item) => (
            <li className="ldg-fav-item is-skeleton" key={item}>
              <span className="ldg-fav-index">{String(item + 1).padStart(2, '0')}</span>
              <span className="ldg-fav-cover ldg-fav-cover--skeleton" />
              <span className="ldg-fav-title-skeleton" />
            </li>
          ))}
        </ol>
      </div>
    )
  }

  const entries = state.data[kind]
  if (entries.length === 0) {
    return <EmptyFrame left="MyAnimeList" right={title} />
  }

  return (
    <ol className="ldg-fav-grid">
      {entries.map((entry, index) => {
        const body = (
          <>
            <span className="ldg-fav-index">{String(index + 1).padStart(2, '0')}</span>
            <span className="ldg-fav-cover">
              {entry.image ? (
                <img src={entry.image} alt="" loading="lazy" referrerPolicy="no-referrer" />
              ) : (
                <span className="ldg-fav-cover-empty" aria-hidden="true" />
              )}
            </span>
            <span className="ldg-fav-title">
              <span>{entry.title}</span>
              {entry.url ? <ArrowUpRightIcon /> : null}
            </span>
          </>
        )

        return (
          <li className="ldg-fav-item" key={entry.key}>
            {entry.url ? (
              <a className="ldg-fav-link" href={entry.url} target="_blank" rel="noreferrer">
                {body}
              </a>
            ) : (
              <div className="ldg-fav-link">{body}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
