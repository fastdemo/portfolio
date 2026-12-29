import type { ReadItem } from '../../shared/content'
import { safeExternalUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { EmptyTable } from './EmptyTable'

interface ReadingChapterProps {
  items: ReadItem[]
}

export function ReadingChapter({ items }: ReadingChapterProps) {
  if (items.length === 0) {
    return <EmptyTable variant="reading" label="Reading list has no entries" columns={['Title', 'Author', 'Type']} />
  }

  return (
    <ol className="ldg-reading-list">
      {items.map((item, index) => {
        const title = tidy(item.title)
        const author = tidy(item.author)
        const kind = tidy(item.kind)
        const url = safeExternalUrl(item.url)
        const titleNode = url ? (
          <a href={url} target="_blank" rel="noreferrer">
            <span>{title || url}</span>
            <ArrowUpRightIcon />
          </a>
        ) : (
          <span>{title || '—'}</span>
        )

        return (
          <li className="ldg-reading-row" key={`${title}-${index}`}>
            <span className="ldg-reading-index">{String(index + 1).padStart(2, '0')}</span>
            <span className="ldg-reading-title">{titleNode}</span>
            <span className="ldg-reading-author">{author || '—'}</span>
            <span className="ldg-reading-kind">{kind || '—'}</span>
          </li>
        )
      })}
    </ol>
  )
}
