import type { StackGroup } from '../../shared/content'
import { tidy } from '../../shared/data'
import { EmptyState } from './EmptyState'

interface StackViewProps {
  groups: StackGroup[]
}

export function StackView({ groups }: StackViewProps) {
  if (groups.length === 0) {
    return <EmptyState label="Stack" message="No tools or languages have been added yet." />
  }

  return (
    <div className="lns-stack">
      {groups.map((group, index) => {
        const label = tidy(group.label)
        const items = (group.items ?? []).map(tidy).filter(Boolean)
        return (
          <section className="lns-stack-group" key={group.id || `${label}-${index}`} aria-label={label || undefined}>
            <h3 className="lns-stack-label">{label || '—'}</h3>
            {items.length ? (
              <ul className="lns-stack-items">
                {items.map((item, itemIndex) => (
                  <li className="lns-stack-item" key={`${item}-${itemIndex}`}>
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="lns-stack-empty" aria-label="No entries">
                —
              </p>
            )}
          </section>
        )
      })}
    </div>
  )
}
