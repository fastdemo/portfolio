import { RefreshIcon } from '../../shared/icons'

interface NoticeProps {
  message: string
  onRetry: () => void
}

export function Notice({ message, onRetry }: NoticeProps) {
  return (
    <div className="lns-notice" role="status">
      <div className="lns-notice-copy">
        <span className="lns-eyebrow">Unavailable</span>
        <p className="lns-notice-text">{message}</p>
      </div>
      <button type="button" className="lns-button" onClick={onRetry}>
        <RefreshIcon />
        <span>Retry</span>
      </button>
    </div>
  )
}
