interface EmptyFrameProps {
  left: string
  right: string
}

export function EmptyFrame({ left, right }: EmptyFrameProps) {
  return (
    <div className="ldg-empty-frame" aria-hidden="true">
      <div className="ldg-empty-frame-top">
        <span>{left}</span>
        <span>{right}</span>
      </div>
      <span className="ldg-empty-frame-mark">—</span>
    </div>
  )
}
