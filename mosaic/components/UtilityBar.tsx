import { withBase } from '../../shared/data'
import { ThemeToggle } from '../../shared/ThemeToggle'

interface UtilityBarProps {
  sample: boolean
}

export function UtilityBar({ sample }: UtilityBarProps) {
  return (
    <header className="msc-utility">
      <div className="msc-utility-inner">
        <a className="msc-hub-link" href={withBase('')} aria-label="Back to Main portfolio index">
          <span className="msc-hub-brand">Main</span>
          <span className="msc-hub-slash" aria-hidden="true">
            /
          </span>
          <span>Mosaic</span>
          <span className="msc-hub-num">06</span>
        </a>

        <div className="msc-utility-right">
          {sample ? (
            <span
              className="msc-sample"
              title="Placeholder content. Replace it in shared/content/portfolio.json."
            >
              <span className="msc-sample-mark" aria-hidden="true" />
              Sample content
            </span>
          ) : null}
          <ThemeToggle className="msc-theme" />
        </div>
      </div>
    </header>
  )
}
