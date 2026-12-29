import type { StackGroup } from '../../shared/content'
import { tidy } from '../../shared/data'
import { countOf, pad } from '../format'
import { EmptyFrame } from './EmptyFrame'
import { Reveal } from './Reveal'
import { SpreadHead } from './SpreadHead'

interface StackSpreadProps {
  groups: StackGroup[]
}

export function StackSpread({ groups }: StackSpreadProps) {
  const list = groups ?? []

  return (
    <section id="fl-stack" className="fl-spread fl-stack" aria-labelledby="fl-stack-title" tabIndex={-1}>
      <Reveal>
        <SpreadHead
          number="03"
          title="Stack"
          titleId="fl-stack-title"
          kicker="Tools and languages"
          aside={list.length ? countOf(list.length, 'group', 'groups') : undefined}
        />
      </Reveal>

      {list.length === 0 ? (
        <Reveal delay={0.05}>
          <EmptyFrame label="Stack" note="No stack groups yet." />
        </Reveal>
      ) : (
        <Reveal delay={0.06}>
          <dl className="fl-stack-list">
            {list.map((group, index) => {
              const label = tidy(group.label)
              const items = (group.items ?? []).map(tidy).filter(Boolean)
              return (
                <div className="fl-stack-row" key={group.id || `${label}-${index}`}>
                  <dt className="fl-stack-label">
                    <span className="fl-stack-num">{pad(index + 1)}</span>
                    <span>{label || '—'}</span>
                  </dt>
                  <dd className="fl-stack-items">
                    {items.length ? (
                      <ul className="fl-stack-words" aria-label={label || undefined}>
                        {items.map((item, itemIndex) => (
                          <li key={`${item}-${itemIndex}`}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <span className="fl-stack-dash">—</span>
                    )}
                  </dd>
                </div>
              )
            })}
          </dl>
        </Reveal>
      )}
    </section>
  )
}
