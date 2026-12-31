import { useEffect, useRef, useState } from 'react'
import { CheckIcon, CopyIcon } from '../../shared/icons'

interface CopyButtonProps {
  value: string
  label: string
}

type CopyState = 'idle' | 'copied' | 'failed'

async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // Fall through to the legacy path below.
  }

  try {
    const area = document.createElement('textarea')
    area.value = value
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.top = '0'
    area.style.left = '0'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  } catch {
    return false
  }
}

export function CopyButton({ value, label }: CopyButtonProps) {
  const [state, setState] = useState<CopyState>('idle')
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    [],
  )

  async function handleCopy() {
    const ok = await copyText(value)
    setState(ok ? 'copied' : 'failed')
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), 1800)
  }

  const rawTarget = label.replace(/^Copy\s+/i, '')
  const target = rawTarget ? `${rawTarget.charAt(0).toUpperCase()}${rawTarget.slice(1)}` : 'Value'
  const ariaLabel = state === 'copied' ? `${target} copied` : state === 'failed' ? `${label} failed` : label
  const announcement =
    state === 'copied' ? 'Copied to clipboard' : state === 'failed' ? 'Could not copy to clipboard' : ''

  return (
    <>
      <button
        type="button"
        className={`msc-copy${state === 'copied' ? ' msc-is-done' : ''}${state === 'failed' ? ' msc-is-failed' : ''}`}
        onClick={handleCopy}
        aria-label={ariaLabel}
        title={label}
      >
        {state === 'copied' ? <CheckIcon /> : <CopyIcon />}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>
    </>
  )
}
