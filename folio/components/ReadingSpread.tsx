import type { ReadItem } from '../../shared/content'
import { safeExternalUrl, tidy } from '../../shared/data'
import { ArrowUpRightIcon } from '../../shared/icons'
import { countOf, pad } from '../format'
import { EmptyFrame } from './EmptyFrame'
import { Reveal } from './Reveal'
import { SpreadHead } from './SpreadHead'

interface ReadingSpreadProps {
  items: ReadItem[]
}

export function ReadingSpread({ items }: ReadingSpreadProps) {
  const list = items ?? []

  return (
    <section id="fl-reading" className="fl-spread fl-reading" aria-labelledby="fl-reading-title" tabIndex={-1}>
      <Reveal>
        <SpreadHead
          number="06"
          title="Reading"
          titleId="fl-reading-title"
          kicker="Books, articles, biographies"
          aside={list.length ? countOf(list.length, 'entry', 'entries') : undefined}
        />
      </Reveal>

      {list.length === 0 ? (
        <Reveal delay={0.05}>
          <EmptyFrame label="Reading" note="No reading entries yet." />
        </Reveal>
      ) : (
        <Reveal delay={0.06}>
          <ol className="fl-reading-list">
            {list.map((item, index) => {
              const title = tidy(item.title)
              const author = tidy(item.author)
              const kind = tidy(item.kind)
              const url = safeExternalUrl(item.url)
              return (
                <li className="fl-reading-row" key={`${title}-${index}`}>
                  <span className="fl-reading-index" aria-hidden="true">
                    {pad(index + 1)}
                  </span>
                  <h3 className="fl-reading-title">
                    {url ? (
                      <a href={url} target="_blank" rel="noreferrer">
                        <span>{title || url}</span>
                        <ArrowUpRightIcon />
                      </a>
                    ) : (
                      <span>{title || '—'}</span>
                    )}
                  </h3>
                  <span className="fl-reading-author">{author || '—'}</span>
                  <span className="fl-reading-kind">{kind || '—'}</span>
                </li>
              )
            })}
          </ol>
        </Reveal>
      )}
    </section>
  )
}
