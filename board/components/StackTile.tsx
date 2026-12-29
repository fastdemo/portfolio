import type { StackGroup } from '../../shared/content'
import { tidy } from '../../shared/data'
import type { TileId } from '../types'
import { EmptyFrame, Kicker, Tile, TileHead } from './Tile'

interface StackTileProps {
  groups: StackGroup[]
  focused: boolean
  onToggleFocus: (id: TileId) => void
}

export function StackTile({ groups, focused, onToggleFocus }: StackTileProps) {
  const clean = (groups ?? []).map((group, index) => ({
    key: tidy(group.id) || `stack-${index}`,
    label: tidy(group.label) || '—',
    items: (group.items ?? []).map(tidy).filter(Boolean),
  }))

  return (
    <Tile id="stack" focused={focused} labelledBy="brd-stack-title">
      <TileHead
        id="stack"
        kicker={<Kicker label="Tools & languages" />}
        title="Stack"
        titleId="brd-stack-title"
        focused={focused}
        onToggleFocus={onToggleFocus}
      />

      {clean.length ? (
        <dl className="brd-stack-list">
          {clean.map((group) => (
            <div className="brd-stack-row" key={group.key}>
              <dt className="brd-stack-label">{group.label}</dt>
              <dd className={`brd-stack-items${group.items.length ? '' : ' is-empty'}`}>
                {group.items.length ? group.items.join(', ') : '—'}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <EmptyFrame left="Stack" right="Tools" caption="No entries" />
      )}
    </Tile>
  )
}
