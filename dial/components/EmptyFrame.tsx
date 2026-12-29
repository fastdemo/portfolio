interface EmptyFrameProps {
  left: string
  right: string
  note: string
}

export function EmptyFrame({ left, right, note }: EmptyFrameProps) {
  return (
    <div className="dl-empty">
      <div className="dl-empty-top">
        <span>{left}</span>
        <span>{right}</span>
      </div>
      <div className="dl-empty-body">
        <span className="dl-empty-mark" aria-hidden="true">
          —
        </span>
      </div>
      <p className="dl-empty-note">{note}</p>
    </div>
  )
}
