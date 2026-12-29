import { RefreshIcon } from '../../shared/icons'

interface NoticeProps {
  message: string
  onRetry?: () => void
  retryLabel?: string
}

export function Notice({ message, onRetry, retryLabel = 'Retry' }: NoticeProps) {
  return (
    <div className="fl-notice" role="status">
      <p className="fl-notice-text">{message}</p>
      {onRetry ? (
        <button type="button" className="fl-button" onClick={onRetry}>
          <RefreshIcon />
          <span>{retryLabel}</span>
        </button>
      ) : null}
    </div>
  )
}
