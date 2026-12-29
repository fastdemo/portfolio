import { withBase } from '../../shared/data'
import { ThemeToggle } from '../../shared/ThemeToggle'

interface TopBarProps {
  sample: boolean
}

export function TopBar({ sample }: TopBarProps) {
  return (
    <header className="fl-topbar">
      <div className="fl-topbar-left">
        <a className="fl-brand" href={withBase('')}>
          Main
        </a>
        <span className="fl-slash" aria-hidden="true">
          /
        </span>
        <span className="fl-current">Folio</span>
        <span className="fl-current-num">05</span>
        {sample ? (
          <span className="fl-sample" title="Placeholder content. Replace it in shared/content/portfolio.json.">
            Sample content
          </span>
        ) : null}
      </div>
      <ThemeToggle className="fl-theme" />
    </header>
  )
}
