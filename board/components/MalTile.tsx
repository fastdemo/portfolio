import type { MalState } from '../../shared/hooks'
import { ArrowUpRightIcon } from '../../shared/icons'
import { pad2 } from '../format'
import { ExpandIcon } from '../icons'
import type { TileId } from '../types'
import { EmptyFrame, Kicker, Notice, Tile, TileHead } from './Tile'

interface MalTileProps {
  kind: 'anime' | 'manga'
  state: MalState
  retry: () => void
  focused: boolean
  onToggleFocus: (id: TileId) => void
}

const REST_LIMIT = 3
const SKELETON_COUNT = 3

export function MalTile({ kind, state, retry, focused, onToggleFocus }: MalTileProps) {
  const title = kind === 'anime' ? 'Anime' : 'Manga'
  const titleId = `brd-${kind}-title`

  const countLabel =
    state.status === 'ready'
      ? state.data[kind].length
        ? pad2(state.data[kind].length)
        : '—'
      : state.status === 'loading'
        ? '…'
        : '—'

  let body

  if (state.status === 'error') {
    body = <Notice message={state.message} onRetry={retry} />
  } else if (state.status === 'unconfigured') {
    body = <EmptyFrame left="MyAnimeList" right={title} caption="Not configured" />
  } else if (state.status === 'loading') {
    body = (
      <div aria-busy="true">
        <p className="sr-only">Loading {kind} favorites from MyAnimeList.</p>
        <ul className="brd-mal-grid" aria-hidden="true">
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <li className="brd-mal-item" key={index}>
              <span className="brd-mal-cover is-skeleton" />
              <span className="brd-mal-title-skeleton" />
            </li>
          ))}
        </ul>
      </div>
    )
  } else {
    const entries = state.data[kind]
    if (entries.length === 0) {
      body = <EmptyFrame left="MyAnimeList" right={title} caption="No entries" />
    } else {
      const visible = focused ? entries : entries.slice(0, REST_LIMIT)
      const remaining = entries.length - visible.length
      body = (
        <>
          <ul className={`brd-mal-grid${focused ? ' is-full' : ''}`}>
            {visible.map((entry, index) => {
              const linkBody = (
                <>
                  <span className={`brd-mal-cover${entry.image ? ' has-image' : ''}`}>
                    {entry.image ? (
                      <img src={entry.image} alt="" loading="lazy" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="brd-mal-cover-mark" aria-hidden="true">
                        —
                      </span>
                    )}
                  </span>
                  <span className="brd-mal-title">
                    <span>{entry.title}</span>
                    {entry.url ? <ArrowUpRightIcon /> : null}
                  </span>
                </>
              )

              return (
                <li className="brd-mal-item" key={entry.key || `${kind}-${index}`}>
                  {entry.url ? (
                    <a className="brd-mal-link" href={entry.url} target="_blank" rel="noreferrer">
                      {linkBody}
                    </a>
                  ) : (
                    <div className="brd-mal-link">{linkBody}</div>
                  )}
                </li>
              )
            })}
          </ul>

          {remaining > 0 ? (
            <button
              type="button"
              className="brd-mal-more"
              onClick={() => onToggleFocus(kind)}
              aria-label={`Show all ${entries.length} ${title.toLowerCase()} favorites`}
            >
              <ExpandIcon />
              <span>+{remaining} more</span>
            </button>
          ) : null}
        </>
      )
    }
  }

  return (
    <Tile id={kind} focused={focused} labelledBy={titleId}>
      <TileHead
        id={kind}
        kicker={<Kicker label="MyAnimeList" meta={countLabel} />}
        title={title}
        titleId={titleId}
        focused={focused}
        onToggleFocus={onToggleFocus}
      />
      <div className="brd-mal-body">{body}</div>
    </Tile>
  )
}
