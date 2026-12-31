import { RefreshIcon } from '../../shared/icons'

interface EmptyStateProps {
  message: string
  compact?: boolean
}

export function EmptyState({ message, compact = false }: EmptyStateProps) {
  return (
    <div className={`msc-empty${compact ? ' msc-empty--compact' : ''}`} role="status">
      <span className="msc-empty-mark" aria-hidden="true">
        —
      </span>
      <p>{message}</p>
    </div>
  )
}

interface NoticeProps {
  message: string
  onRetry?: () => void
  compact?: boolean
}

export function Notice({ message, onRetry, compact = false }: NoticeProps) {
  return (
    <div className={`msc-notice${compact ? ' msc-notice--compact' : ''}`} role="status">
      <p className="msc-notice-text">{message}</p>
      {onRetry ? (
        <button type="button" className="msc-retry" onClick={onRetry}>
          <RefreshIcon />
          <span>Retry</span>
        </button>
      ) : null}
    </div>
  )
}
