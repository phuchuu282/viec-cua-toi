import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'system' | 'light' | 'dark'

/** Preferences of this device. They are not part of the synced data. */
interface Settings {
  /** Used in the greeting. */
  name: string
  theme: Theme
  collapsedAreas: string[]
  setName(name: string): void
  setTheme(theme: Theme): void
  toggleArea(id: string): void
}

// public/theme.js reads the theme from this key before the app starts.
export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      name: '',
      theme: 'system',
      collapsedAreas: [],
      setName: (name) => set({ name }),
      setTheme: (theme) => set({ theme }),
      toggleArea: (id) =>
        set(({ collapsedAreas }) => ({
          collapsedAreas: collapsedAreas.includes(id)
            ? collapsedAreas.filter((other) => other !== id)
            : [...collapsedAreas, id],
        })),
    }),
    { name: 'qlcv:settings' },
  ),
)

export function startTheme(): () => void {
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  const apply = () => {
    const { theme } = useSettings.getState()
    const dark = theme === 'dark' || (theme === 'system' && system.matches)
    document.documentElement.classList.toggle('dark', dark)
  }
  apply()
  system.addEventListener('change', apply)
  const unsubscribe = useSettings.subscribe(apply)
  return () => {
    system.removeEventListener('change', apply)
    unsubscribe()
  }
}
