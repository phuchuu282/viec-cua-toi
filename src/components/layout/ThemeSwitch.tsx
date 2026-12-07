import { type LucideIcon, Monitor, Moon, Sun } from 'lucide-react'
import { type Theme, useSettings } from '../../store/settings'

const OPTIONS: { theme: Theme; label: string; Icon: LucideIcon }[] = [
  { theme: 'light', label: 'Giao diện sáng', Icon: Sun },
  { theme: 'dark', label: 'Giao diện tối', Icon: Moon },
  { theme: 'system', label: 'Theo thiết bị', Icon: Monitor },
]

export function ThemeSwitch() {
  const { theme: current, setTheme } = useSettings()
  return (
    <div role="group" aria-label="Giao diện" className="flex gap-1">
      {OPTIONS.map(({ theme, label, Icon }) => (
        <button
          key={theme}
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={theme === current}
          onClick={() => setTheme(theme)}
          className="grid size-11 place-items-center rounded-lg text-muted hover:bg-hover aria-pressed:bg-hover aria-pressed:text-ink md:size-8"
        >
          <Icon size={16} />
        </button>
      ))}
    </div>
  )
}
