interface EmptyStateProps {
  label: string
  message: string
}

export function EmptyState({ label, message }: EmptyStateProps) {
  return (
    <div className="lns-empty" role="status">
      <div className="lns-empty-top">
        <span className="lns-empty-label">{label}</span>
        <span className="lns-empty-mark" aria-hidden="true">
          —
        </span>
      </div>
      <p className="lns-empty-text">{message}</p>
    </div>
  )
}
