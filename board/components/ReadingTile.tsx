import type { ReadItem } from '../../shared/content'
import { safeExternalUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { pad2 } from '../format'
import type { TileId } from '../types'
import { EmptyFrame, Kicker, Tile, TileHead } from './Tile'

interface ReadingTileProps {
  items: ReadItem[]
  focused: boolean
  onToggleFocus: (id: TileId) => void
}

export function ReadingTile({ items, focused, onToggleFocus }: ReadingTileProps) {
  const clean = (items ?? []).map((item, index) => ({
    key: `${tidy(item.title) || 'read'}-${index}`,
    index,
    title: tidy(item.title),
    author: tidy(item.author),
    kind: tidy(item.kind),
    url: safeExternalUrl(item.url),
  }))

  return (
    <Tile id="reading" focused={focused} labelledBy="brd-reading-title">
      <TileHead
        id="reading"
        kicker={<Kicker label="Books & articles" meta={clean.length ? pad2(clean.length) : '—'} />}
        title="Reading"
        titleId="brd-reading-title"
        focused={focused}
        onToggleFocus={onToggleFocus}
      />

      {clean.length ? (
        <ol className="brd-reading-list">
          {clean.map((entry) => (
            <li className="brd-reading-row" key={entry.key}>
              <span className="brd-reading-index" aria-hidden="true">
                {pad2(entry.index + 1)}
              </span>
              <div className="brd-reading-copy">
                <p className="brd-reading-title">
                  {entry.url ? (
                    <a href={entry.url} target="_blank" rel="noreferrer">
                      <span>{entry.title || entry.url}</span>
                      <ArrowUpRightIcon />
                    </a>
                  ) : (
                    <span>{entry.title || '—'}</span>
                  )}
                </p>
                <p className="brd-reading-meta">
                  <span>{entry.author || '—'}</span>
                  {entry.kind ? (
                    <>
                      <span className="brd-meta-sep" aria-hidden="true">
                        ·
                      </span>
                      <span className="brd-reading-kind">{entry.kind}</span>
                    </>
                  ) : null}
                </p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyFrame left="Reading list" right="Books" caption="No entries" />
      )}
    </Tile>
  )
}
