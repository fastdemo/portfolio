import { RefreshIcon } from '../../shared/icons'

interface NoticeProps {
  message: string
  onRetry?: () => void
}

export function Notice({ message, onRetry }: NoticeProps) {
  return (
    <div className="ldg-notice" role="status">
      <span>{message}</span>
      {onRetry ? (
        <button type="button" className="ldg-retry" onClick={onRetry}>
          <RefreshIcon />
          Retry
        </button>
      ) : null}
    </div>
  )
}
