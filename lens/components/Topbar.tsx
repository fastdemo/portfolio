import type { RefObject } from 'react'
import { withBase } from '../../shared/data'
import { ThemeToggle } from '../../shared/ThemeToggle'

interface TopbarProps {
  sample: boolean
  barRef: RefObject<HTMLElement | null>
}

export function Topbar({ sample, barRef }: TopbarProps) {
  return (
    <header className="lns-topbar lns-glass" ref={barRef}>
      <div className="lns-topbar-left">
        <a className="lns-brand" href={withBase('')}>
          Main
        </a>
        <span className="lns-slash" aria-hidden="true">
          /
        </span>
        <span className="lns-current">Lens</span>
        <span className="lns-current-num">03</span>
        {sample ? (
          <span className="lns-sample" title="Placeholder content. Replace it in shared/content/portfolio.json.">
            Sample content
          </span>
        ) : null}
      </div>
      <ThemeToggle className="lns-theme" />
    </header>
  )
}
