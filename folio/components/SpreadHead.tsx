import type { ReactNode } from 'react'

interface SpreadHeadProps {
  number: string
  title: string
  titleId: string
  kicker?: string
  aside?: ReactNode
  className?: string
}

export function SpreadHead({ number, title, titleId, kicker, aside, className }: SpreadHeadProps) {
  return (
    <header className={`fl-head${className ? ` ${className}` : ''}`}>
      <p className="fl-head-meta">
        <span className="fl-head-num">{number}</span>
        {kicker ? (
          <>
            <span className="fl-head-sep" aria-hidden="true">
              /
            </span>
            <span className="fl-head-kicker">{kicker}</span>
          </>
        ) : null}
        {aside ? <span className="fl-head-aside">{aside}</span> : null}
      </p>
      <h2 className="fl-head-title" id={titleId}>
        {title}
      </h2>
    </header>
  )
}
