import type { ReadItem } from '../../shared/content'
import { safeExternalUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { pad2 } from '../chapters'
import { EmptyFrame } from './EmptyFrame'

interface ReadingPanelProps {
  items: ReadItem[]
}

export function ReadingPanel({ items }: ReadingPanelProps) {
  if (items.length === 0) {
    return <EmptyFrame left="Reading" right="List" note="No reading list yet." />
  }

  return (
    <ol className="dl-reading">
      {items.map((item, index) => {
        const title = tidy(item.title)
        const author = tidy(item.author)
        const kind = tidy(item.kind)
        const url = safeExternalUrl(item.url)
        return (
          <li className="dl-reading-row" key={`${title}-${index}`}>
            <span className="dl-reading-index dl-nums">{pad2(index + 1)}</span>
            <div className="dl-reading-main">
              {url ? (
                <a className="dl-reading-title" href={url} target="_blank" rel="noreferrer">
                  <span>{title || url}</span>
                  <ArrowUpRightIcon />
                </a>
              ) : (
                <span className="dl-reading-title">{title || '—'}</span>
              )}
              <span className="dl-reading-author">{author || '—'}</span>
            </div>
            <span className="dl-reading-kind">{kind || '—'}</span>
          </li>
        )
      })}
    </ol>
  )
}
