import { MoonIcon, SunIcon } from './icons'
import { useTheme } from './theme'

interface ThemeToggleProps {
  className?: string
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  const Icon = theme === 'dark' ? SunIcon : MoonIcon

  return (
    <button type="button" className={className} onClick={toggleTheme} aria-label={`Switch to ${next} theme`}>
      <Icon />
      <span>{next === 'dark' ? 'Dark' : 'Light'}</span>
    </button>
  )
}
