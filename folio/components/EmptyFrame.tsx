interface EmptyFrameProps {
  label: string
  note: string
}

export function EmptyFrame({ label, note }: EmptyFrameProps) {
  return (
    <div className="fl-empty">
      <div className="fl-empty-top">
        <span className="fl-label">{label}</span>
        <span className="fl-empty-mark" aria-hidden="true">
          —
        </span>
      </div>
      <p className="fl-empty-note">{note}</p>
    </div>
  )
}
