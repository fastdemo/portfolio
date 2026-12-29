import { RefreshIcon } from '../../shared/icons'

interface NoticeProps {
  message: string
  onRetry?: () => void
  retryLabel?: string
}

export function Notice({ message, onRetry, retryLabel = 'Retry' }: NoticeProps) {
  return (
    <div className="dl-notice" role="status">
      <span className="dl-notice-text">{message}</span>
      {onRetry ? (
        <button type="button" className="dl-retry" onClick={onRetry}>
          <RefreshIcon />
          {retryLabel}
        </button>
      ) : null}
    </div>
  )
}
