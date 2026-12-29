import type { ReadItem } from '../../shared/content'
import { safeExternalUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { pad2 } from '../lib/format'
import { EmptyState } from './EmptyState'

interface ReadingViewProps {
  items: ReadItem[]
}

export function ReadingView({ items }: ReadingViewProps) {
  if (items.length === 0) {
    return <EmptyState label="Reading" message="The reading list is empty." />
  }

  return (
    <ol className="lns-reading">
      {items.map((item, index) => {
        const title = tidy(item.title)
        const author = tidy(item.author)
        const kind = tidy(item.kind)
        const url = safeExternalUrl(item.url)

        return (
          <li className="lns-reading-row" key={`${title}-${index}`}>
            <span className="lns-reading-index" aria-hidden="true">
              {pad2(index + 1)}
            </span>
            <span className="lns-reading-title">
              {url ? (
                <a href={url} target="_blank" rel="noreferrer">
                  <span>{title || url}</span>
                  <ArrowUpRightIcon />
                </a>
              ) : (
                <span>{title || '—'}</span>
              )}
            </span>
            <span className="lns-reading-author">{author || '—'}</span>
            <span className="lns-reading-kind">{kind || '—'}</span>
          </li>
        )
      })}
    </ol>
  )
}
