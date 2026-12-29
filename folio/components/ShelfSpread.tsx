import type { MalState } from '../../shared/hooks'
import { ArrowUpRightIcon } from '../../shared/icons'
import { countOf, pad } from '../format'
import { EmptyFrame } from './EmptyFrame'
import { Notice } from './Notice'
import { Reveal } from './Reveal'
import { SpreadHead } from './SpreadHead'

interface ShelfSpreadProps {
  id: string
  number: string
  kind: 'anime' | 'manga'
  titleId: string
  state: MalState
  retry: () => void
}

const SKELETON_COUNT = 6

function friendlyMessage(message: string): string {
  const trimmed = (message ?? '').trim()
  if (!trimmed || /^(failed to fetch|load failed|networkerror|network request failed)/i.test(trimmed)) {
    return 'MyAnimeList favorites are unavailable right now.'
  }
  return trimmed
}

export function ShelfSpread({ id, number, kind, titleId, state, retry }: ShelfSpreadProps) {
  const label = kind === 'anime' ? 'Anime' : 'Manga'
  const entries = state.status === 'ready' ? state.data[kind] : []
  const aside =
    state.status === 'ready' && entries.length ? countOf(entries.length, 'title', 'titles') : undefined

  return (
    <section
      id={id}
      className={`fl-spread fl-shelf fl-shelf--${kind}${kind === 'manga' ? ' fl-spread--tint' : ''}`}
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <Reveal>
        <SpreadHead
          number={number}
          title={label}
          titleId={titleId}
          kicker="MyAnimeList favorites"
          aside={aside}
        />
      </Reveal>

      {state.status === 'error' ? (
        <Reveal delay={0.05}>
          <Notice message={friendlyMessage(state.message)} onRetry={retry} />
        </Reveal>
      ) : state.status === 'unconfigured' ? (
        <Reveal delay={0.05}>
          <EmptyFrame label="MyAnimeList" note="No MyAnimeList username configured." />
        </Reveal>
      ) : state.status === 'loading' ? (
        <Reveal delay={0.05}>
          <div aria-busy="true">
            <p className="sr-only">Loading {kind} favorites from MyAnimeList.</p>
            <ul className="fl-shelf-grid" aria-hidden="true">
              {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <li className="fl-shelf-card fl-is-skeleton" key={index}>
                  <span className="fl-shelf-cover" />
                  <span className="fl-shelf-title-bar" />
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      ) : entries.length === 0 ? (
        <Reveal delay={0.05}>
          <EmptyFrame label="MyAnimeList" note={`No favorite ${kind} listed yet.`} />
        </Reveal>
      ) : (
        <Reveal delay={0.05}>
          <ul className="fl-shelf-grid">
            {entries.map((entry, index) => {
              const body = (
                <>
                  <span className="fl-shelf-cover">
                    {entry.image ? (
                      <img src={entry.image} alt="" loading="lazy" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="fl-shelf-cover-empty" aria-hidden="true">
                        —
                      </span>
                    )}
                  </span>
                  <span className="fl-shelf-meta">
                    <span className="fl-shelf-index">{pad(index + 1)}</span>
                    {entry.url ? <ArrowUpRightIcon /> : null}
                  </span>
                  <span className="fl-shelf-title">{entry.title}</span>
                </>
              )

              return (
                <li className="fl-shelf-card" key={entry.key}>
                  {entry.url ? (
                    <a className="fl-shelf-link" href={entry.url} target="_blank" rel="noreferrer">
                      {body}
                    </a>
                  ) : (
                    <div className="fl-shelf-link">{body}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </Reveal>
      )}
    </section>
  )
}
