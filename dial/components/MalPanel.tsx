import type { MalState } from '../../shared/hooks'
import { ArrowUpRightIcon } from '../../shared/icons'
import { pad2 } from '../chapters'
import { EmptyFrame } from './EmptyFrame'
import { Notice } from './Notice'

interface MalPanelProps {
  kind: 'anime' | 'manga'
  state: MalState
  retry: () => void
}

const SKELETON_COUNT = 6
const FALLBACK_ERROR = 'MyAnimeList favorites are unavailable right now.'

function friendlyMessage(message: string): string {
  const trimmed = message.trim()
  if (/^(MyAnimeList|Sample favorites)\b/.test(trimmed)) return trimmed
  return FALLBACK_ERROR
}

export function MalPanel({ kind, state, retry }: MalPanelProps) {
  const title = kind === 'anime' ? 'Anime' : 'Manga'

  if (state.status === 'error') {
    return <Notice message={friendlyMessage(state.message)} onRetry={retry} />
  }

  if (state.status === 'unconfigured') {
    return <EmptyFrame left="MyAnimeList" right={title} note="No MyAnimeList username set." />
  }

  if (state.status === 'loading') {
    return (
      <div aria-busy="true">
        <p className="sr-only">Loading {kind} favorites from MyAnimeList.</p>
        <ol className="dl-fav-grid" aria-hidden="true">
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <li className="dl-fav-item" key={index}>
              <span className="dl-fav-index dl-nums">{pad2(index + 1)}</span>
              <span className="dl-fav-cover is-skeleton" />
              <span className="dl-fav-title-skeleton" />
            </li>
          ))}
        </ol>
      </div>
    )
  }

  const entries = state.data[kind]
  if (entries.length === 0) {
    return <EmptyFrame left="MyAnimeList" right={title} note={`No ${kind} favorites listed.`} />
  }

  return (
    <ol className="dl-fav-grid">
      {entries.map((entry, index) => {
        const body = (
          <>
            <span className="dl-fav-index dl-nums">{pad2(index + 1)}</span>
            <span className="dl-fav-cover">
              {entry.image ? (
                <img src={entry.image} alt="" loading="lazy" referrerPolicy="no-referrer" />
              ) : (
                <span className="dl-media-cross" aria-hidden="true" />
              )}
            </span>
            <span className="dl-fav-title">
              <span>{entry.title}</span>
              {entry.url ? <ArrowUpRightIcon /> : null}
            </span>
          </>
        )

        return (
          <li className="dl-fav-item" key={entry.key}>
            {entry.url ? (
              <a className="dl-fav-link" href={entry.url} target="_blank" rel="noreferrer">
                {body}
              </a>
            ) : (
              <div className="dl-fav-link">{body}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
