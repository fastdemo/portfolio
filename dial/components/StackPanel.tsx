import type { StackGroup } from '../../shared/content'
import { tidy } from '../../shared/data'
import { pad2 } from '../chapters'
import { EmptyFrame } from './EmptyFrame'

interface StackPanelProps {
  groups: StackGroup[]
}

export function StackPanel({ groups }: StackPanelProps) {
  const cleaned = groups.map((group, index) => ({
    key: tidy(group.id) || `${tidy(group.label) || 'group'}-${index}`,
    label: tidy(group.label),
    items: (group.items ?? []).map(tidy).filter(Boolean),
  }))

  if (cleaned.length === 0) {
    return <EmptyFrame left="Stack" right="Groups" note="No stack listed." />
  }

  return (
    <ol className="dl-stack">
      {cleaned.map((group, index) => (
        <li className="dl-stack-row" key={group.key}>
          <div className="dl-stack-head">
            <span className="dl-stack-num dl-nums">{pad2(index + 1)}</span>
            <h3 className="dl-stack-label">{group.label || '—'}</h3>
          </div>
          {group.items.length ? (
            <ul className="dl-stack-items" aria-label={`${group.label || 'Stack'} items`}>
              {group.items.map((item, itemIndex) => (
                <li key={`${item}-${itemIndex}`}>{item}</li>
              ))}
            </ul>
          ) : (
            <span className="dl-dash">—</span>
          )}
        </li>
      ))}
    </ol>
  )
}
