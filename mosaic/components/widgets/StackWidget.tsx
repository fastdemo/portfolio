import type { StackGroup } from '../../../shared/content'
import { tidy } from '../../../shared/data'
import { TileHead } from '../GlassTile'
import { EmptyState } from '../States'

interface StackGroupView {
  key: string
  label: string
  items: string[]
}

function normalizeGroups(groups: StackGroup[]): StackGroupView[] {
  return (groups ?? []).map((group, index) => ({
    key: `${tidy(group.id) || 'stack'}-${index}`,
    label: tidy(group.label) || 'Group',
    items: (group.items ?? []).map(tidy).filter(Boolean),
  }))
}

export function StackRest({ groups }: { groups: StackGroup[] }) {
  const normalized = normalizeGroups(groups)

  return (
    <div className="msc-stack-rest">
      <TileHead id="msc-stack-title" title="Stack" />

      {normalized.length === 0 ? (
        <EmptyState message="No stack groups have been added yet." compact />
      ) : (
        <ul className="msc-stack-preview">
          {normalized.map((group) => {
            const preview = group.items.slice(0, 2)
            const extra = group.items.length - preview.length
            return (
              <li className="msc-stack-row" key={group.key}>
                <span className="msc-stack-label">{group.label}</span>
                <span className="msc-stack-values">
                  {preview.length > 0 ? preview.join(', ') : '—'}
                  {extra > 0 ? <span className="msc-stack-more">{` +${extra}`}</span> : null}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function StackSheet({ groups }: { groups: StackGroup[] }) {
  const normalized = normalizeGroups(groups)

  if (normalized.length === 0) {
    return <EmptyState message="No stack groups have been added yet." />
  }

  return (
    <dl className="msc-stack-spec">
      {normalized.map((group, index) => (
        <div className="msc-stack-group" key={group.key}>
          <dt className="msc-stack-group-term">
            <span className="msc-stack-group-num" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="msc-stack-group-label">{group.label}</span>
          </dt>
          <dd className="msc-stack-group-desc">
            {group.items.length > 0 ? (
              <ul className="msc-stack-items">
                {group.items.map((item, itemIndex) => (
                  <li key={`${item}-${itemIndex}`}>{item}</li>
                ))}
              </ul>
            ) : (
              <span className="msc-muted">—</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
